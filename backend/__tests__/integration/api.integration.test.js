const request = require('supertest');
const { app } = require('../../server');
const fs = require('fs').promises;
const path = require('path');

describe('Integration Tests - API Endpoints', () => {
  const testDataDir = path.join(__dirname, '../../data');
  const testPersonaFile = path.join(testDataDir, 'persona.json');

  beforeAll(async () => {
    // Ensure test data directory exists
    await fs.mkdir(testDataDir, { recursive: true });
  });

  afterEach(async () => {
    // Clean up test data after each test
    try {
      await fs.writeFile(testPersonaFile, JSON.stringify({ persona: '' }));
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe('INTENTIONAL FAILING TEST', () => {
    it('should fail to demonstrate test-before-commit workflow', async () => {
      // This test is intentionally failing to demonstrate that
      // githubPR.ts will NOT create a commit when tests fail
      
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      // Intentionally wrong assertion - this will fail!
      expect(response.body.status).toBe('WRONG_VALUE_TO_CAUSE_FAILURE');
      
      // This test proves that:
      // 1. Tests run before commits
      // 2. Failed tests prevent commits
      // 3. The repository stays clean
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('hasAnthropicKey');
      expect(response.body).toHaveProperty('hasOpenAIKey');
    });

    it('should indicate API key availability', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(typeof response.body.hasAnthropicKey).toBe('boolean');
      expect(typeof response.body.hasOpenAIKey).toBe('boolean');
    });
  });

  describe('GET /api/persona', () => {
    it('should return empty persona initially', async () => {
      const response = await request(app)
        .get('/api/persona')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('persona');
      expect(typeof response.body.persona).toBe('string');
    });

    it('should return saved persona', async () => {
      // First save a persona
      const testPersona = 'Tech enthusiast sharing coding tips';
      await request(app)
        .post('/api/persona')
        .send({ persona: testPersona })
        .expect(200);

      // Then retrieve it
      const response = await request(app)
        .get('/api/persona')
        .expect(200);

      expect(response.body.persona).toBe(testPersona);
    });
  });

  describe('POST /api/persona', () => {
    it('should save persona successfully', async () => {
      const testPersona = 'Food blogger sharing recipes and restaurant reviews';

      const response = await request(app)
        .post('/api/persona')
        .send({ persona: testPersona })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('persona', testPersona);
    });

    it('should update existing persona', async () => {
      const firstPersona = 'First persona';
      const secondPersona = 'Updated persona';

      // Save first persona
      await request(app)
        .post('/api/persona')
        .send({ persona: firstPersona })
        .expect(200);

      // Update with second persona
      const response = await request(app)
        .post('/api/persona')
        .send({ persona: secondPersona })
        .expect(200);

      expect(response.body.persona).toBe(secondPersona);

      // Verify it was updated
      const getResponse = await request(app)
        .get('/api/persona')
        .expect(200);

      expect(getResponse.body.persona).toBe(secondPersona);
    });

    it('should handle empty persona', async () => {
      const response = await request(app)
        .post('/api/persona')
        .send({ persona: '' })
        .expect(200);

      expect(response.body.persona).toBe('');
    });

    it('should persist persona to file system', async () => {
      const testPersona = 'Travel blogger exploring the world';

      await request(app)
        .post('/api/persona')
        .send({ persona: testPersona })
        .expect(200);

      // Read directly from file
      const fileContent = await fs.readFile(testPersonaFile, 'utf8');
      const savedData = JSON.parse(fileContent);

      expect(savedData.persona).toBe(testPersona);
    });
  });

  describe('POST /api/generate', () => {
    beforeEach(async () => {
      // Set up a test persona
      await request(app)
        .post('/api/persona')
        .send({ persona: 'Tech content creator' })
        .expect(200);
    });

    it('should return error when no image is provided', async () => {
      const response = await request(app)
        .post('/api/generate')
        .send({ persona: 'Test persona', provider: 'anthropic' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toMatch(/no image/i);
    });

    it('should return error when API key is not configured', async () => {
      // Create a minimal test image (1x1 PNG)
      const testImageBuffer = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      );

      // Only test if both API keys are missing
      if (!process.env.ANTHROPIC_API_KEY && !process.env.OPENAI_API_KEY) {
        const response = await request(app)
          .post('/api/generate')
          .attach('image', testImageBuffer, 'test.png')
          .field('persona', 'Test persona')
          .field('provider', 'anthropic')
          .field('description', 'Test image')
          .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toMatch(/api key/i);
      } else {
        // Skip this test if API keys are configured
        expect(true).toBe(true);
      }
    });

    it('should accept image upload with multipart/form-data', async () => {
      // Create a minimal test image (1x1 PNG)
      const testImageBuffer = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      );

      const response = await request(app)
        .post('/api/generate')
        .attach('image', testImageBuffer, 'test.png')
        .field('persona', 'Test persona')
        .field('provider', 'anthropic')
        .field('description', 'A simple test image');

      // Either success (200) if API key is configured, or error (400/500) if not
      expect([200, 400, 500]).toContain(response.status);
      
      if (response.status === 200) {
        // If successful, check response structure
        expect(response.body).toBeDefined();
      } else {
        // If error, should have error message
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should handle different image types', async () => {
      const imageTypes = [
        { ext: 'png', mime: 'image/png' },
        { ext: 'jpg', mime: 'image/jpeg' },
        { ext: 'gif', mime: 'image/gif' }
      ];

      for (const imageType of imageTypes) {
        const testImageBuffer = Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          'base64'
        );

        const response = await request(app)
          .post('/api/generate')
          .attach('image', testImageBuffer, `test.${imageType.ext}`)
          .field('persona', 'Test persona')
          .field('provider', 'anthropic')
          .field('description', 'Test image');

        // Should either succeed or fail with proper error
        expect([200, 400, 500]).toContain(response.status);
      }
    });
  });

  describe('Integration - Full workflow', () => {
    it('should handle complete persona save and retrieve workflow', async () => {
      const testPersona = 'Fitness coach sharing workout tips and motivation';

      // 1. Save persona
      const saveResponse = await request(app)
        .post('/api/persona')
        .send({ persona: testPersona })
        .expect(200);

      expect(saveResponse.body.success).toBe(true);

      // 2. Retrieve persona
      const getResponse = await request(app)
        .get('/api/persona')
        .expect(200);

      expect(getResponse.body.persona).toBe(testPersona);

      // 3. Check health endpoint
      const healthResponse = await request(app)
        .get('/api/health')
        .expect(200);

      expect(healthResponse.body.status).toBe('ok');

      // 4. Update persona
      const newPersona = 'Updated fitness coach profile';
      const updateResponse = await request(app)
        .post('/api/persona')
        .send({ persona: newPersona })
        .expect(200);

      expect(updateResponse.body.persona).toBe(newPersona);

      // 5. Verify update
      const verifyResponse = await request(app)
        .get('/api/persona')
        .expect(200);

      expect(verifyResponse.body.persona).toBe(newPersona);
    });

    it('should maintain persona state across multiple requests', async () => {
      const personas = [
        'First persona',
        'Second persona',
        'Third persona'
      ];

      for (const persona of personas) {
        await request(app)
          .post('/api/persona')
          .send({ persona })
          .expect(200);

        const response = await request(app)
          .get('/api/persona')
          .expect(200);

        expect(response.body.persona).toBe(persona);
      }
    });
  });

  describe('Error handling', () => {
    it('should handle malformed JSON in persona endpoint', async () => {
      const response = await request(app)
        .post('/api/persona')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);
    });

    it('should handle missing persona field in POST request', async () => {
      const response = await request(app)
        .post('/api/persona')
        .send({})
        .expect(200);

      // Should handle undefined persona
      expect(response.body).toHaveProperty('persona');
    });

    it('should return 404 for unknown endpoints', async () => {
      await request(app)
        .get('/api/unknown')
        .expect(404);
    });

    it('should handle CORS preflight requests', async () => {
      const response = await request(app)
        .options('/api/health')
        .expect(204);
    });
  });
});
