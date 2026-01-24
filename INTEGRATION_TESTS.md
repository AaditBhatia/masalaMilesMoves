# Integration Tests for masalaMilesMoves

## Overview

This project includes comprehensive integration tests that validate the entire Instagram Post Generator application, including API endpoints, AI provider integrations, and full user workflows.

## 🏗️ Test Architecture

### Test Structure

```
masalaMilesMoves/
├── backend/
│   ├── __tests__/
│   │   ├── integration/
│   │   │   ├── api.integration.test.js          # API endpoint tests
│   │   │   └── ai-providers.integration.test.js # AI provider tests
│   │   └── unit/
│   ├── jest.config.js                            # Unit test config
│   ├── jest.integration.config.js                # Integration test config
│   └── server.js                                 # Express server
└── ...
```

### Test Categories

1. **API Integration Tests** (`api.integration.test.js`)
   - Health check endpoint
   - Persona management (GET/POST)
   - Image upload and generation
   - Error handling
   - Full workflow scenarios

2. **AI Provider Tests** (`ai-providers.integration.test.js`)
   - Anthropic Claude integration
   - OpenAI GPT-4 integration
   - Response format validation
   - Error handling for invalid keys

## 🚀 Running Tests

### Method 1: Run in Daytona Container (Recommended)

This method creates a fresh container, uploads your code, installs dependencies, and runs tests in an isolated environment.

```bash
# From the Daytons root directory
npm run integration-tests

# Or use the shell script
./test-integration.sh       # macOS/Linux
test-integration.bat        # Windows
```

**What happens:**
1. ✅ Creates a Daytona sandbox container
2. ✅ Uploads masalaMilesMoves project files
3. ✅ Installs all dependencies
4. ✅ Runs integration tests
5. ✅ Displays results
6. ✅ Cleans up automatically

**Prerequisites:**
- `DAYTONA_API_KEY` environment variable set
- Dependencies installed in root Daytons directory

### Method 2: Run Locally (Quick Testing)

```bash
# Navigate to backend directory
cd masalaMilesMoves/backend

# Install dependencies (first time only)
npm install

# Run integration tests
npm run test:integration

# Run with watch mode
npm run test:integration:watch

# Run with coverage
npm run test:integration:coverage

# Run all tests (unit + integration)
npm run test:all
```

### Method 3: Run Specific Test Files

```bash
# Run only API tests
npm test -- __tests__/integration/api.integration.test.js

# Run only AI provider tests
npm test -- __tests__/integration/ai-providers.integration.test.js
```

## 📋 Test Coverage

### API Endpoints

#### ✅ GET /api/health
- Returns health status
- Indicates API key availability
- Proper JSON response format

#### ✅ GET /api/persona
- Returns empty persona initially
- Returns saved persona
- Proper error handling

#### ✅ POST /api/persona
- Saves persona successfully
- Updates existing persona
- Handles empty persona
- Persists to file system
- Maintains state across requests

#### ✅ POST /api/generate
- Validates image requirement
- Handles different image types (PNG, JPG, GIF)
- Accepts multipart/form-data
- Returns proper error for missing API keys
- Validates response format

### AI Provider Integration

#### ✅ Anthropic Claude
- Detects missing API key
- Rejects placeholder keys
- Throws error with invalid key
- (Optional) Validates real API response format

#### ✅ OpenAI GPT-4
- Constructs proper request format
- Handles invalid keys
- (Optional) Validates real API response format

### Full Workflows

#### ✅ Complete User Journey
1. Save persona
2. Retrieve persona
3. Check health
4. Update persona
5. Verify update

#### ✅ State Management
- Persona persists across requests
- Multiple updates work correctly
- File system sync

### Error Handling

#### ✅ Input Validation
- Missing image file
- Invalid JSON format
- Missing required fields
- Malformed requests

#### ✅ API Errors
- Missing API keys
- Invalid API keys
- Network failures
- Timeout handling

#### ✅ HTTP Errors
- 404 for unknown endpoints
- 400 for bad requests
- 500 for server errors
- CORS preflight handling

## 🔧 Configuration

### Environment Variables

The tests respect these environment variables:

```bash
# API Keys (optional for most tests)
ANTHROPIC_API_KEY=sk-ant-xxxxx
OPENAI_API_KEY=sk-xxxxx

# Test Configuration
NODE_ENV=test
RUN_LIVE_API_TESTS=false  # Set to 'true' to enable real API calls
```

**Note:** Most tests run WITHOUT making real API calls. Set `RUN_LIVE_API_TESTS=true` only if you want to test against real AI APIs (will consume API credits).

### Jest Configuration

#### Integration Test Config (`jest.integration.config.js`)

```javascript
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/integration/**/*.test.js'],
  collectCoverageFrom: [
    'server.js',
    '!**/__tests__/**',
    '!node_modules/**'
  ],
  coverageThreshold: {
    global: {
      statements: 70,
      branches: 60,
      functions: 70,
      lines: 70
    }
  },
  setupFilesAfterEnv: ['<rootDir>/__tests__/setup.js'],
  testTimeout: 30000
};
```

## 📊 Test Results

### Expected Output

```
PASS  __tests__/integration/api.integration.test.js
  Integration Tests - API Endpoints
    GET /api/health
      ✓ should return health status (45ms)
      ✓ should indicate API key availability (12ms)
    GET /api/persona
      ✓ should return empty persona initially (15ms)
      ✓ should return saved persona (28ms)
    POST /api/persona
      ✓ should save persona successfully (22ms)
      ✓ should update existing persona (35ms)
      ✓ should handle empty persona (18ms)
      ✓ should persist persona to file system (25ms)
    POST /api/generate
      ✓ should return error when no image is provided (14ms)
      ✓ should accept image upload with multipart/form-data (120ms)
      ✓ should handle different image types (245ms)
    Integration - Full workflow
      ✓ should handle complete persona save and retrieve workflow (55ms)
      ✓ should maintain persona state across multiple requests (48ms)
    Error handling
      ✓ should handle malformed JSON (12ms)
      ✓ should handle missing persona field (16ms)
      ✓ should return 404 for unknown endpoints (11ms)
      ✓ should handle CORS preflight requests (9ms)

PASS  __tests__/integration/ai-providers.integration.test.js
  Integration Tests - AI Providers
    Anthropic Integration
      ✓ should throw error when API key is not configured (8ms)
      ✓ should throw error with placeholder API key (6ms)
      ✓ should throw error with invalid API key (2450ms)
    OpenAI Integration
      ✓ should construct proper request format (1820ms)
    Response Format Validation
      ✓ should handle and parse JSON response correctly (3ms)
      ✓ should validate response structure matches expected format (2ms)

Test Suites: 2 passed, 2 total
Tests:       23 passed, 23 total
Snapshots:   0 total
Time:        5.234s
```

## 🐛 Troubleshooting

### Tests Fail to Start

**Problem:** `Cannot find module 'supertest'`
```bash
cd masalaMilesMoves/backend
npm install
```

**Problem:** `DAYTONA_API_KEY is required`
```bash
# Add to .env file in Daytons root
echo "DAYTONA_API_KEY=your_key_here" >> .env
```

### Daytona Container Tests Fail

**Problem:** Upload fails or times out
- Check your internet connection
- Verify Daytona API key is valid
- Check Daytona dashboard for service status

**Problem:** Dependencies won't install in container
- Check the container has internet access
- Verify npm registry is accessible
- Try running locally first to ensure package.json is valid

### Tests Timeout

**Problem:** Tests take too long
- Increase timeout in jest config (default: 30000ms)
- Check network connectivity
- Verify API endpoints are accessible

**Problem:** Sandbox takes too long to initialize
```typescript
// Adjust in runIntegrationTests.ts
await sleep(15000)  // Increase if needed
```

### API Key Tests Fail

**Problem:** "API key not configured" errors
- This is expected if keys aren't set
- Tests are designed to pass without real API keys
- Set `RUN_LIVE_API_TESTS=true` only if you want to test real APIs

**Problem:** Real API calls fail
- Verify API key is valid
- Check API quota/limits
- Ensure proper key format (sk-ant-... or sk-...)

### File System Tests Fail

**Problem:** "Permission denied" on persona.json
```bash
# Ensure backend/data directory is writable
chmod 755 masalaMilesMoves/backend/data
```

**Problem:** Persona doesn't persist
- Check file system permissions
- Verify `backend/data/` directory exists
- Check for any filesystem errors in logs

## 🔐 Security Notes

### API Keys in Tests

- ✅ Tests work WITHOUT real API keys (mocked)
- ✅ Real API calls are disabled by default
- ✅ API keys never logged or exposed
- ❌ Never commit API keys to repository
- ❌ Never enable `RUN_LIVE_API_TESTS` in CI/CD

### Test Data

- All test data is temporary
- Tests clean up after themselves
- No real user data is used
- Test images are minimal (1x1 pixel)

## 📈 Continuous Integration

### GitHub Actions Example

```yaml
name: Integration Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: |
          cd masalaMilesMoves/backend
          npm install
      - name: Run integration tests
        run: |
          cd masalaMilesMoves/backend
          npm run test:integration
        env:
          NODE_ENV: test
          RUN_LIVE_API_TESTS: false
```

## 🎯 Best Practices

### Writing New Tests

1. **Isolate tests** - Each test should be independent
2. **Clean up** - Use `afterEach` to reset state
3. **Mock external APIs** - Don't rely on real API calls
4. **Test error cases** - Not just happy paths
5. **Use descriptive names** - Make failures easy to diagnose

### Test Organization

```javascript
describe('Feature Name', () => {
  describe('Specific Functionality', () => {
    it('should do something specific', async () => {
      // Arrange
      const input = setupTestData();
      
      // Act
      const result = await functionUnderTest(input);
      
      // Assert
      expect(result).toMatchExpectedOutput();
    });
  });
});
```

### Coverage Goals

- **Statements:** 70%+
- **Branches:** 60%+
- **Functions:** 70%+
- **Lines:** 70%+

## 🔗 Related Documentation

- [QUICKSTART_TESTS.md](./QUICKSTART_TESTS.md) - Quick start guide
- [TEST_ARCHITECTURE.md](./TEST_ARCHITECTURE.md) - Detailed architecture
- [README.md](./README.md) - Main project documentation
- [DEPLOYMENT_SUCCESS.md](./DEPLOYMENT_SUCCESS.md) - Deployment info

## 📞 Support

For issues or questions:
1. Check troubleshooting section above
2. Review test output for specific errors
3. Check Jest documentation: https://jestjs.io/
4. Check Supertest docs: https://github.com/visionmedia/supertest
5. Check Daytona docs: https://www.daytona.io/docs
