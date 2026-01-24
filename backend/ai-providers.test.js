const { generateWithAnthropic, generateWithOpenAI } = require('./server');

// Mock fetch globally
global.fetch = jest.fn();

describe('AI Provider Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ANTHROPIC_API_KEY = 'test-anthropic-key-1234567890';
    process.env.OPENAI_API_KEY = 'test-openai-key';
  });

  describe('generateWithAnthropic', () => {
    it('should throw error when API key is not configured', async () => {
      delete process.env.ANTHROPIC_API_KEY;

      await expect(
        generateWithAnthropic('base64data', 'image/jpeg', 'Test persona', 'Test description')
      ).rejects.toThrow('Anthropic API key is not configured');
    });

    it('should throw error when API key is placeholder', async () => {
      process.env.ANTHROPIC_API_KEY = 'PASTE_YOUR_ANTHROPIC_KEY_HERE';

      await expect(
        generateWithAnthropic('base64data', 'image/jpeg', 'Test persona', 'Test description')
      ).rejects.toThrow('Anthropic API key is not configured');
    });

    it('should make correct API request to Anthropic', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                caption: 'Test caption',
                hashtags: ['#test1', '#test2'],
                cta: 'Test CTA'
              })
            }
          ]
        })
      };

      global.fetch.mockResolvedValue(mockResponse);

      const result = await generateWithAnthropic(
        'testbase64',
        'image/jpeg',
        'Travel blogger persona',
        'Beautiful sunset'
      );

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.anthropic.com/v1/messages',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'x-api-key': 'test-anthropic-key-1234567890',
            'anthropic-version': '2023-06-01'
          })
        })
      );

      expect(result).toEqual({
        caption: 'Test caption',
        hashtags: ['#test1', '#test2'],
        cta: 'Test CTA'
      });
    });

    it('should handle API error responses', async () => {
      const mockResponse = {
        ok: false,
        statusText: 'Bad Request',
        text: async () => JSON.stringify({
          error: { message: 'Invalid API key' }
        })
      };

      global.fetch.mockResolvedValue(mockResponse);

      await expect(
        generateWithAnthropic('base64data', 'image/jpeg', 'Test persona', 'Test description')
      ).rejects.toThrow('Anthropic API error');
    });

    it('should handle invalid JSON response', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          content: [
            {
              type: 'text',
              text: 'This is not valid JSON'
            }
          ]
        })
      };

      global.fetch.mockResolvedValue(mockResponse);

      await expect(
        generateWithAnthropic('base64data', 'image/jpeg', 'Test persona', 'Test description')
      ).rejects.toThrow('Invalid response format from Anthropic');
    });

    it('should extract JSON from markdown code blocks', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          content: [
            {
              type: 'text',
              text: '```json\n{"caption": "Test", "hashtags": ["#test"], "cta": "Click here"}\n```'
            }
          ]
        })
      };

      global.fetch.mockResolvedValue(mockResponse);

      const result = await generateWithAnthropic(
        'base64data',
        'image/jpeg',
        'Test persona',
        'Test description'
      );

      expect(result).toEqual({
        caption: 'Test',
        hashtags: ['#test'],
        cta: 'Click here'
      });
    });
  });

  describe('generateWithOpenAI', () => {
    it('should make correct API request to OpenAI', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  caption: 'OpenAI test caption',
                  hashtags: ['#openai', '#test'],
                  cta: 'Learn more'
                })
              }
            }
          ]
        })
      };

      global.fetch.mockResolvedValue(mockResponse);

      const result = await generateWithOpenAI(
        'testbase64',
        'image/png',
        'Tech reviewer persona',
        'Latest gadget'
      );

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-openai-key'
          })
        })
      );

      expect(result).toEqual({
        caption: 'OpenAI test caption',
        hashtags: ['#openai', '#test'],
        cta: 'Learn more'
      });
    });

    it('should handle OpenAI API errors', async () => {
      const mockResponse = {
        ok: false,
        statusText: 'Unauthorized',
        text: async () => 'Invalid API key'
      };

      global.fetch.mockResolvedValue(mockResponse);

      await expect(
        generateWithOpenAI('base64data', 'image/jpeg', 'Test persona', 'Test description')
      ).rejects.toThrow('OpenAI API error');
    });

    it('should handle invalid JSON response from OpenAI', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Not valid JSON'
              }
            }
          ]
        })
      };

      global.fetch.mockResolvedValue(mockResponse);

      await expect(
        generateWithOpenAI('base64data', 'image/jpeg', 'Test persona', 'Test description')
      ).rejects.toThrow('Invalid response format from OpenAI');
    });

    it('should extract JSON from OpenAI response with markdown', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Here is the JSON:\n{"caption": "AI generated", "hashtags": ["#ai"], "cta": "Try it"}'
              }
            }
          ]
        })
      };

      global.fetch.mockResolvedValue(mockResponse);

      const result = await generateWithOpenAI(
        'base64data',
        'image/jpeg',
        'Test persona',
        'Test description'
      );

      expect(result).toEqual({
        caption: 'AI generated',
        hashtags: ['#ai'],
        cta: 'Try it'
      });
    });
  });
});
