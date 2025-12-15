const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File upload configuration
const upload = multer({ storage: multer.memoryStorage() });

// Data file paths
const DATA_DIR = path.join(__dirname, 'data');
const PERSONA_FILE = path.join(DATA_DIR, 'persona.json');

// Initialize data directory
async function initDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(PERSONA_FILE);
    } catch {
      await fs.writeFile(PERSONA_FILE, JSON.stringify({ persona: '' }));
    }
  } catch (error) {
    console.error('Error initializing data directory:', error);
  }
}

initDataDir();

// Routes

// Get persona
app.get('/api/persona', async (req, res) => {
  try {
    const data = await fs.readFile(PERSONA_FILE, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: 'Failed to read persona' });
  }
});

// Save persona
app.post('/api/persona', async (req, res) => {
  try {
    const { persona } = req.body;
    await fs.writeFile(PERSONA_FILE, JSON.stringify({ persona }));
    res.json({ success: true, persona });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save persona' });
  }
});

// Generate post with Anthropic
async function generateWithAnthropic(imageBase64, mediaType, persona, description) {
  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'PASTE_YOUR_ANTHROPIC_KEY_HERE') {
    throw new Error('Anthropic API key is not configured. Please add your API key to the .env file.');
  }
  
  console.log('Generating with Anthropic...');
  console.log('Media type:', mediaType);
  console.log('Persona length:', persona.length);
  console.log('Description:', description);
  console.log('Image size:', imageBase64.length, 'bytes');
  console.log('API key starts with:', process.env.ANTHROPIC_API_KEY.substring(0, 10) + '...');
  
  const requestBody = {
    model: 'claude-opus-4-5-20251101',
    max_tokens: 1000,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType,
              data: imageBase64
            }
          },
          {
            type: 'text',
            text: `You are an Instagram content expert. Generate an engaging Instagram post for this image.

Content Creator Persona: ${persona}

Photo Description/Context: ${description}

Create a post that matches the persona's voice and incorporates the context provided. The post should feel authentic and natural to this creator's brand.

Respond ONLY with valid JSON (no markdown, no backticks) in this exact format:
{
  "caption": "Your engaging 2-3 sentence caption here",
  "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3"],
  "cta": "Your call-to-action here"
}`
          }
        ]
      }
    ]
  };
  
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Anthropic API Error Response:', errorBody);
    let errorMessage = response.statusText;
    try {
      const errorJson = JSON.parse(errorBody);
      errorMessage = errorJson.error?.message || errorJson.message || errorBody;
    } catch (e) {
      errorMessage = errorBody;
    }
    throw new Error(`Anthropic API error: ${errorMessage}`);
  }

  const data = await response.json();
  const content = data.content.find(item => item.type === 'text')?.text || '';
  
  // Clean and parse JSON
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error('Invalid response format from Anthropic');
}

// Generate post with OpenAI
async function generateWithOpenAI(imageBase64, mediaType, persona, description) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:${mediaType};base64,${imageBase64}`
              }
            },
            {
              type: 'text',
              text: `You are an Instagram content expert. Generate an engaging Instagram post for this image.

Content Creator Persona: ${persona}

Photo Description/Context: ${description}

Create a post that matches the persona's voice and incorporates the context provided. The post should feel authentic and natural to this creator's brand.

Respond ONLY with valid JSON (no markdown, no backticks) in this exact format:
{
  "caption": "Your engaging 2-3 sentence caption here",
  "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3"],
  "cta": "Your call-to-action here"
}`
            }
          ]
        }
      ],
      max_tokens: 500
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('OpenAI API Error:', errorBody);
    throw new Error(`OpenAI API error: ${response.statusText} - ${errorBody}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  
  // Clean and parse JSON
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error('Invalid response format from OpenAI');
}

// Generate post
app.post('/api/generate', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided' });
    }

    const { persona, provider, description } = req.body;
    const imageBase64 = req.file.buffer.toString('base64');
    const mediaType = req.file.mimetype;

    let result;
    
    if (provider === 'openai') {
      if (!process.env.OPENAI_API_KEY) {
        return res.status(400).json({ error: 'OpenAI API key not configured' });
      }
      result = await generateWithOpenAI(imageBase64, mediaType, persona, description || '');
    } else {
      if (!process.env.ANTHROPIC_API_KEY) {
        return res.status(400).json({ error: 'Anthropic API key not configured' });
      }
      result = await generateWithAnthropic(imageBase64, mediaType, persona, description || '');
    }

    res.json(result);
  } catch (error) {
    console.error('Error generating post:', error);
    res.status(500).json({ error: error.message || 'Failed to generate post' });
  }
});

// Instagram upload endpoint
app.post('/api/instagram/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided' });
    }

    const { persona, provider, description, imageUrl } = req.body;

    // Check Instagram credentials
    if (!process.env.INSTAGRAM_ACCESS_TOKEN || !process.env.INSTAGRAM_ACCOUNT_ID) {
      return res.status(400).json({
        error: 'Instagram credentials not configured. Please add INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_ACCOUNT_ID to your .env file.'
      });
    }

    // Generate caption
    const imageBase64 = req.file.buffer.toString('base64');
    const mediaType = req.file.mimetype;

    let result;
    if (provider === 'openai') {
      if (!process.env.OPENAI_API_KEY) {
        return res.status(400).json({ error: 'OpenAI API key not configured' });
      }
      result = await generateWithOpenAI(imageBase64, mediaType, persona, description || '');
    } else {
      if (!process.env.ANTHROPIC_API_KEY) {
        return res.status(400).json({ error: 'Anthropic API key not configured' });
      }
      result = await generateWithAnthropic(imageBase64, mediaType, persona, description || '');
    }

    // Combine caption components
    const fullCaption = `${result.caption}\n\n${result.cta}\n\n${result.hashtags.join(' ')}`;

    // Upload to Instagram
    // Note: imageUrl must be a publicly accessible URL
    if (!imageUrl) {
      return res.status(400).json({
        error: 'imageUrl is required. The image must be publicly accessible for Instagram Graph API.'
      });
    }

    // Step 1: Create media container
    const containerResponse = await fetch(
      `https://graph.facebook.com/v18.0/${process.env.INSTAGRAM_ACCOUNT_ID}/media`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image_url: imageUrl,
          caption: fullCaption,
          access_token: process.env.INSTAGRAM_ACCESS_TOKEN
        })
      }
    );

    if (!containerResponse.ok) {
      const error = await containerResponse.text();
      return res.status(500).json({ error: `Failed to create media container: ${error}` });
    }

    const containerData = await containerResponse.json();
    const creationId = containerData.id;

    // Step 2: Wait for processing
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Step 3: Publish media
    const publishResponse = await fetch(
      `https://graph.facebook.com/v18.0/${process.env.INSTAGRAM_ACCOUNT_ID}/media_publish`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          creation_id: creationId,
          access_token: process.env.INSTAGRAM_ACCESS_TOKEN
        })
      }
    );

    if (!publishResponse.ok) {
      const error = await publishResponse.text();
      return res.status(500).json({ error: `Failed to publish media: ${error}` });
    }

    const publishData = await publishResponse.json();

    res.json({
      success: true,
      postId: publishData.id,
      caption: fullCaption,
      generatedContent: result
    });

  } catch (error) {
    console.error('Error uploading to Instagram:', error);
    res.status(500).json({ error: error.message || 'Failed to upload to Instagram' });
  }
});

// Check Instagram configuration
app.get('/api/instagram/status', (req, res) => {
  res.json({
    configured: !!(process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_ACCOUNT_ID),
    hasAccessToken: !!process.env.INSTAGRAM_ACCESS_TOKEN,
    hasAccountId: !!process.env.INSTAGRAM_ACCOUNT_ID
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
    hasOpenAIKey: !!process.env.OPENAI_API_KEY,
    hasInstagramConfig: !!(process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_ACCOUNT_ID)
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});