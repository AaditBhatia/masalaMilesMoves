const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();
const InstagramService = require('./instagramService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File upload configuration
const upload = multer({ storage: multer.memoryStorage() });

// Instagram service
const instagramService = new InstagramService();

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

// Instagram API Endpoints

// Get Instagram account info
app.get('/api/instagram/account', async (req, res) => {
  try {
    const accountInfo = await instagramService.getAccountInfo();
    res.json(accountInfo);
  } catch (error) {
    console.error('Error getting Instagram account info:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Instagram OAuth authorization URL
app.get('/api/instagram/auth-url', (req, res) => {
  try {
    const authUrl = instagramService.getAuthorizationUrl();
    res.json({ authUrl });
  } catch (error) {
    console.error('Error getting auth URL:', error);
    res.status(500).json({ error: error.message });
  }
});

// Instagram OAuth callback
app.get('/api/instagram/callback', async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).send('Authorization code not provided');
    }

    // Exchange code for token
    const tokenData = await instagramService.exchangeCodeForToken(code);

    // Get long-lived token
    const longLivedToken = await instagramService.getLongLivedToken(tokenData.access_token);

    // Get Instagram account ID
    const { instagramAccountId, pageAccessToken } = await instagramService.getInstagramAccountId(longLivedToken.access_token);

    // Return the credentials that need to be added to .env
    res.send(`
      <html>
        <head>
          <title>Instagram Connected</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              max-width: 800px;
              margin: 50px auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            h1 { color: #4CAF50; }
            pre {
              background: #f4f4f4;
              padding: 15px;
              border-radius: 4px;
              overflow-x: auto;
            }
            .warning {
              background: #fff3cd;
              padding: 15px;
              border-radius: 4px;
              margin: 20px 0;
              border-left: 4px solid #ffc107;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>✓ Instagram Connected Successfully!</h1>
            <p>Add these credentials to your <code>.env</code> file:</p>
            <pre>INSTAGRAM_USER_ID=${instagramAccountId}
INSTAGRAM_ACCESS_TOKEN=${pageAccessToken}</pre>
            <div class="warning">
              <strong>Important:</strong> This access token will expire in about 60 days. You'll need to refresh it before it expires.
            </div>
            <p>After updating your .env file, restart the server and close this window.</p>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error in OAuth callback:', error);
    res.status(500).send(`
      <html>
        <head>
          <title>Instagram Connection Error</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              max-width: 800px;
              margin: 50px auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            h1 { color: #f44336; }
            .error {
              background: #ffebee;
              padding: 15px;
              border-radius: 4px;
              margin: 20px 0;
              border-left: 4px solid #f44336;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>✗ Connection Failed</h1>
            <div class="error">
              <strong>Error:</strong> ${error.message}
            </div>
            <p>Please try again or check your Instagram Business Account setup.</p>
          </div>
        </body>
      </html>
    `);
  }
});

// Post to Instagram
app.post('/api/instagram/publish', async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;

    if (!imageUrl || !caption) {
      return res.status(400).json({ error: 'Image URL and caption are required' });
    }

    const result = await instagramService.postToInstagram(imageUrl, caption);

    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('Error publishing to Instagram:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
    hasOpenAIKey: !!process.env.OPENAI_API_KEY,
    hasInstagramConfig: !!(process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_USER_ID)
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});