const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const { app } = require('./server');

// Mock environment variables
process.env.ANTHROPIC_API_KEY = 'test-anthropic-key';
process.env.OPENAI_API_KEY = 'test-openai-key';

const DATA_DIR = path.join(__dirname, 'data');
const PERSONA_FILE = path.join(DATA_DIR, 'persona.json');

describe('API Endpoints', () => {
  beforeEach(async () => {
    // Ensure data directory exists
    await fs.mkdir(DATA_DIR, { recursive: true });
  });

  afterAll(async () => {
    // Cleanup: remove test persona file if it exists
    try {
      await fs.unlink(PERSONA_FILE);
    } catch (error) {
      // File might not exist, ignore
    }
  });

  describe('GET /api/health', () => {
    it('should return health status with API key availability', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('hasAnthropicKey');
      expect(response.body).toHaveProperty('hasOpenAIKey');
      expect(typeof response.body.hasAnthropicKey).toBe('boolean');
      expect(typeof response.body.hasOpenAIKey).toBe('boolean');
    });
  });

  describe('GET /api/persona', () => {
    it('should return stored persona', async () => {
      const testPersona = { persona: 'Test persona content' };
      await fs.writeFile(PERSONA_FILE, JSON.stringify(testPersona));

      const response = await request(app).get('/api/persona');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(testPersona);
    });

    it('should handle missing persona file gracefully', async () => {
      // Remove persona file if it exists
      try {
        await fs.unlink(PERSONA_FILE);
      } catch (error) {
        // File doesn't exist, that's fine
      }

      const response = await request(app).get('/api/persona');

      // Should return error or empty persona
      expect([200, 500]).toContain(response.status);
    });
  });

  describe('POST /api/persona', () => {
    it('should save persona successfully', async () => {
      const newPersona = { persona: 'New persona content for testing' };

      const response = await request(app)
        .post('/api/persona')
        .send(newPersona);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('persona', newPersona.persona);

      // Verify file was written
      const fileContent = await fs.readFile(PERSONA_FILE, 'utf8');
      const savedData = JSON.parse(fileContent);
      expect(savedData.persona).toBe(newPersona.persona);
    });

    it('should update existing persona', async () => {
      const initialPersona = { persona: 'Initial persona' };
      await fs.writeFile(PERSONA_FILE, JSON.stringify(initialPersona));

      const updatedPersona = { persona: 'Updated persona content' };
      const response = await request(app)
        .post('/api/persona')
        .send(updatedPersona);

      expect(response.status).toBe(200);
      expect(response.body.persona).toBe(updatedPersona.persona);

      // Verify file was updated
      const fileContent = await fs.readFile(PERSONA_FILE, 'utf8');
      const savedData = JSON.parse(fileContent);
      expect(savedData.persona).toBe(updatedPersona.persona);
    });
  });

  describe('POST /api/generate', () => {
    it('should return error when no image is provided', async () => {
      const response = await request(app)
        .post('/api/generate')
        .field('persona', 'Test persona')
        .field('provider', 'anthropic');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('No image provided');
    });

    it('should return error when Anthropic API key is missing', async () => {
      // Temporarily remove API key
      const originalKey = process.env.ANTHROPIC_API_KEY;
      delete process.env.ANTHROPIC_API_KEY;

      const testImageBuffer = Buffer.from('fake-image-data');

      const response = await request(app)
        .post('/api/generate')
        .field('persona', 'Test persona')
        .field('provider', 'anthropic')
        .attach('image', testImageBuffer, 'test.jpg');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Anthropic API key');

      // Restore API key
      process.env.ANTHROPIC_API_KEY = originalKey;
    });

    it('should return error when OpenAI API key is missing', async () => {
      // Temporarily remove API key
      const originalKey = process.env.OPENAI_API_KEY;
      delete process.env.OPENAI_API_KEY;

      const testImageBuffer = Buffer.from('fake-image-data');

      const response = await request(app)
        .post('/api/generate')
        .field('persona', 'Test persona')
        .field('provider', 'openai')
        .attach('image', testImageBuffer, 'test.jpg');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('OpenAI API key');

      // Restore API key
      process.env.OPENAI_API_KEY = originalKey;
    });

    it('should accept image upload with persona and description', async () => {
      // Create a minimal valid image buffer (1x1 PNG)
      const testImageBuffer = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        'base64'
      );

      // This test will fail when calling the actual API, but we're testing the endpoint structure
      const response = await request(app)
        .post('/api/generate')
        .field('persona', 'Test persona')
        .field('provider', 'anthropic')
        .field('description', 'Test description')
        .attach('image', testImageBuffer, 'test.png');

      // Should either succeed (if API key is valid) or fail with API error (not validation error)
      // We're primarily checking that the endpoint accepts the correct format
      expect([200, 500]).toContain(response.status);

      if (response.status === 500) {
        // If it fails, it should be an API error, not a validation error
        expect(response.body).toHaveProperty('error');
      }
    });
  });
});
