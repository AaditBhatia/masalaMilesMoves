#!/usr/bin/env node

/**
 * Instagram Upload Script
 * Uploads an image to Instagram with AI-generated caption
 *
 * Usage: node upload-to-instagram.js <image_path> [description]
 */

const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

// Configuration
const INSTAGRAM_ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const INSTAGRAM_ACCOUNT_ID = process.env.INSTAGRAM_ACCOUNT_ID;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Logging
const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, `upload-${Date.now()}.log`);

async function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  console.log(message);

  try {
    await fs.mkdir(LOG_DIR, { recursive: true });
    await fs.appendFile(LOG_FILE, logMessage);
  } catch (error) {
    console.error('Failed to write to log file:', error);
  }
}

async function generateCaption(imageBase64, mediaType, persona, description) {
  await log('Generating caption with AI...');

  // Use Anthropic Claude by default, fallback to OpenAI
  if (ANTHROPIC_API_KEY) {
    await log('Using Anthropic Claude for generation');
    return await generateWithAnthropic(imageBase64, mediaType, persona, description);
  } else if (OPENAI_API_KEY) {
    await log('Using OpenAI GPT-4 for generation');
    return await generateWithOpenAI(imageBase64, mediaType, persona, description);
  } else {
    throw new Error('No AI API key configured (ANTHROPIC_API_KEY or OPENAI_API_KEY)');
  }
}

async function generateWithAnthropic(imageBase64, mediaType, persona, description) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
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
    })
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.statusText}`);
  }

  const data = await response.json();
  const content = data.content.find(item => item.type === 'text')?.text || '';
  const jsonMatch = content.match(/\{[\s\S]*\}/);

  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }

  throw new Error('Invalid response format from Anthropic');
}

async function generateWithOpenAI(imageBase64, mediaType, persona, description) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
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
    throw new Error(`OpenAI API error: ${response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  const jsonMatch = content.match(/\{[\s\S]*\}/);

  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }

  throw new Error('Invalid response format from OpenAI');
}

async function uploadToInstagram(imageUrl, caption) {
  await log('Uploading to Instagram...');

  // Step 1: Create media container
  await log('Step 1: Creating media container...');
  const containerResponse = await fetch(
    `https://graph.facebook.com/v18.0/${INSTAGRAM_ACCOUNT_ID}/media`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_url: imageUrl,
        caption: caption,
        access_token: INSTAGRAM_ACCESS_TOKEN
      })
    }
  );

  if (!containerResponse.ok) {
    const error = await containerResponse.text();
    throw new Error(`Failed to create media container: ${error}`);
  }

  const containerData = await containerResponse.json();
  const creationId = containerData.id;
  await log(`Media container created: ${creationId}`);

  // Step 2: Wait for processing (Instagram needs time to process the image)
  await log('Waiting for media to process...');
  await new Promise(resolve => setTimeout(resolve, 5000));

  // Step 3: Publish media
  await log('Step 2: Publishing media...');
  const publishResponse = await fetch(
    `https://graph.facebook.com/v18.0/${INSTAGRAM_ACCOUNT_ID}/media_publish`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        creation_id: creationId,
        access_token: INSTAGRAM_ACCESS_TOKEN
      })
    }
  );

  if (!publishResponse.ok) {
    const error = await publishResponse.text();
    throw new Error(`Failed to publish media: ${error}`);
  }

  const publishData = await publishResponse.json();
  await log(`Successfully published to Instagram! Post ID: ${publishData.id}`);

  return publishData;
}

async function main() {
  try {
    // Parse command line arguments
    const imagePath = process.argv[2];
    const description = process.argv[3] || '';

    if (!imagePath) {
      throw new Error('Image path is required. Usage: node upload-to-instagram.js <image_path> [description]');
    }

    await log('=== Instagram Upload Started ===');
    await log(`Image path: ${imagePath}`);
    await log(`Description: ${description || '(none)'}`);

    // Validate environment variables
    if (!INSTAGRAM_ACCESS_TOKEN) {
      throw new Error('INSTAGRAM_ACCESS_TOKEN not found in environment variables');
    }
    if (!INSTAGRAM_ACCOUNT_ID) {
      throw new Error('INSTAGRAM_ACCOUNT_ID not found in environment variables');
    }

    // Read image file
    await log('Reading image file...');
    const fullPath = path.resolve(process.cwd(), imagePath);
    const imageBuffer = await fs.readFile(fullPath);
    const imageBase64 = imageBuffer.toString('base64');

    // Detect media type
    const ext = path.extname(imagePath).toLowerCase();
    const mediaTypeMap = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp'
    };
    const mediaType = mediaTypeMap[ext] || 'image/jpeg';
    await log(`Media type: ${mediaType}`);

    // Load persona
    await log('Loading persona...');
    const personaPath = path.join(__dirname, '..', 'data', 'persona.json');
    let persona = '';
    try {
      const personaData = await fs.readFile(personaPath, 'utf8');
      const personaJson = JSON.parse(personaData);
      persona = personaJson.persona || '';
      await log(`Persona loaded (${persona.length} characters)`);
    } catch (error) {
      await log('No persona found, using default');
    }

    // Generate caption
    const generated = await generateCaption(imageBase64, mediaType, persona, description);
    await log('Caption generated successfully');
    await log(`Caption: ${generated.caption}`);
    await log(`Hashtags: ${generated.hashtags.join(' ')}`);
    await log(`CTA: ${generated.cta}`);

    // Combine caption components
    const fullCaption = `${generated.caption}\n\n${generated.cta}\n\n${generated.hashtags.join(' ')}`;

    // For GitHub Actions, we need a publicly accessible URL
    // This is a placeholder - in production, you'd upload to a CDN or use a temporary hosting service
    // For now, this script expects the image to be publicly accessible or you need to modify it to upload to a CDN first

    // Note: Instagram Graph API requires publicly accessible image URLs
    // You'll need to upload the image to a CDN or hosting service first
    await log('Note: This script requires modification to upload images to a CDN first');
    await log('Instagram Graph API requires publicly accessible image URLs');

    // Example: If you have a CDN URL
    // const imageUrl = await uploadToCDN(imageBuffer);
    // await uploadToInstagram(imageUrl, fullCaption);

    await log('=== Upload process completed ===');
    await log(`Full caption:\n${fullCaption}`);

  } catch (error) {
    await log(`ERROR: ${error.message}`);
    await log(error.stack);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { uploadToInstagram, generateCaption };
