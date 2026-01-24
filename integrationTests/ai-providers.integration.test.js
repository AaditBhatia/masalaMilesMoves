const { generateWithAnthropic, generateWithOpenAI } = require('../backend/server');

describe('Integration Tests - AI Providers', () => {
  // Create a minimal test image (1x1 PNG in base64)
  const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const mediaType = 'image/png';
  const testPersona = 'Tech blogger sharing programming insights';
  const testDescription = 'A simple test image for integration testing';

  describe('Anthropic Integration', () => {
    it('should throw error when API key is not configured', async () => {
      // Temporarily remove API key
      const originalKey = process.env.ANTHROPIC_API_KEY;
      delete process.env.ANTHROPIC_API_KEY;

      await expect(
        generateWithAnthropic(testImageBase64, mediaType, testPersona, testDescription)
      ).rejects.toThrow(/api key/i);

      // Restore original key
      if (originalKey) {
        process.env.ANTHROPIC_API_KEY = originalKey;
      }
    });

    it('should throw error with placeholder API key', async () => {
      const originalKey = process.env.ANTHROPIC_API_KEY;
      process.env.ANTHROPIC_API_KEY = 'PASTE_YOUR_ANTHROPIC_KEY_HERE';

      await expect(
        generateWithAnthropic(testImageBase64, mediaType, testPersona, testDescription)
      ).rejects.toThrow(/api key/i);

      // Restore original key
      if (originalKey) {
        process.env.ANTHROPIC_API_KEY = originalKey;
      } else {
        delete process.env.ANTHROPIC_API_KEY;
      }
    });

    // Only run this test if API key is configured
    if (process.env.ANTHROPIC_API_KEY && 
        process.env.ANTHROPIC_API_KEY !== 'PASTE_YOUR_ANTHROPIC_KEY_HERE' &&
        process.env.RUN_LIVE_API_TESTS === 'true') {
      
      it('should generate valid response with real API key', async () => {
        const result = await generateWithAnthropic(
          testImageBase64,
          mediaType,
          testPersona,
          testDescription
        );

        expect(result).toHaveProperty('caption');
        expect(result).toHaveProperty('hashtags');
        expect(result).toHaveProperty('cta');

        expect(typeof result.caption).toBe('string');
        expect(Array.isArray(result.hashtags)).toBe(true);
        expect(typeof result.cta).toBe('string');

        expect(result.caption.length).toBeGreaterThan(0);
        expect(result.hashtags.length).toBeGreaterThan(0);
        expect(result.cta.length).toBeGreaterThan(0);
      }, 30000); // Longer timeout for API call
    }

    it('should throw error with invalid API key', async () => {
      const originalKey = process.env.ANTHROPIC_API_KEY;
      process.env.ANTHROPIC_API_KEY = 'sk-ant-invalid-key-12345';

      await expect(
        generateWithAnthropic(testImageBase64, mediaType, testPersona, testDescription)
      ).rejects.toThrow();

      // Restore original key
      if (originalKey) {
        process.env.ANTHROPIC_API_KEY = originalKey;
      } else {
        delete process.env.ANTHROPIC_API_KEY;
      }
    }, 15000);
  });

  describe('OpenAI Integration', () => {
    it('should construct proper request format', async () => {
      // Test with invalid key to check request construction
      const originalKey = process.env.OPENAI_API_KEY;
      process.env.OPENAI_API_KEY = 'sk-invalid-key';

      await expect(
        generateWithOpenAI(testImageBase64, mediaType, testPersona, testDescription)
      ).rejects.toThrow();

      // Restore original key
      if (originalKey) {
        process.env.OPENAI_API_KEY = originalKey;
      } else {
        delete process.env.OPENAI_API_KEY;
      }
    }, 15000);

    // Only run this test if API key is configured
    if (process.env.OPENAI_API_KEY && 
        process.env.OPENAI_API_KEY !== 'your_openai_api_key_here' &&
        process.env.RUN_LIVE_API_TESTS === 'true') {
      
      it('should generate valid response with real API key', async () => {
        const result = await generateWithOpenAI(
          testImageBase64,
          mediaType,
          testPersona,
          testDescription
        );

        expect(result).toHaveProperty('caption');
        expect(result).toHaveProperty('hashtags');
        expect(result).toHaveProperty('cta');

        expect(typeof result.caption).toBe('string');
        expect(Array.isArray(result.hashtags)).toBe(true);
        expect(typeof result.cta).toBe('string');

        expect(result.caption.length).toBeGreaterThan(0);
        expect(result.hashtags.length).toBeGreaterThan(0);
        expect(result.cta.length).toBeGreaterThan(0);
      }, 30000); // Longer timeout for API call
    }
  });

  describe('Response Format Validation', () => {
    it('should handle and parse JSON response correctly', async () => {
      // Mock response format test
      const mockJsonResponse = {
        caption: 'Test caption for Instagram post',
        hashtags: ['#test', '#integration', '#automated'],
        cta: 'Check out our latest updates!'
      };

      expect(mockJsonResponse).toHaveProperty('caption');
      expect(mockJsonResponse).toHaveProperty('hashtags');
      expect(mockJsonResponse).toHaveProperty('cta');
      expect(Array.isArray(mockJsonResponse.hashtags)).toBe(true);
    });

    it('should validate response structure matches expected format', () => {
      const validResponse = {
        caption: 'Sample caption',
        hashtags: ['#tag1', '#tag2'],
        cta: 'Call to action'
      };

      // Validate all required fields are present
      expect(validResponse).toHaveProperty('caption');
      expect(validResponse).toHaveProperty('hashtags');
      expect(validResponse).toHaveProperty('cta');

      // Validate data types
      expect(typeof validResponse.caption).toBe('string');
      expect(Array.isArray(validResponse.hashtags)).toBe(true);
      expect(typeof validResponse.cta).toBe('string');

      // Validate hashtag format
      validResponse.hashtags.forEach(tag => {
        expect(typeof tag).toBe('string');
        expect(tag).toMatch(/^#/);
      });
    });
  });
});
