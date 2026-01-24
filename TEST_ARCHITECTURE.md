# Integration Test Architecture

## Overview

This document describes the architecture and design decisions for the masalaMilesMoves integration test suite.

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Test Runner Entry Points                │
├─────────────────────────────────────────────────────────────┤
│  • npm run integration-tests (Daytona)                      │
│  • npm run test:integration (Local)                          │
│  • ./test-integration.sh (Shell script)                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Daytona Container (Optional)             │
├─────────────────────────────────────────────────────────────┤
│  1. Create sandbox                                          │
│  2. Upload project files                                    │
│  3. Install dependencies                                    │
│  4. Execute tests                                           │
│  5. Cleanup                                                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       Jest Test Runner                      │
├─────────────────────────────────────────────────────────────┤
│  Configuration: jest.integration.config.js                  │
│  Test Timeout: 30000ms                                      │
│  Environment: Node.js                                       │
└─────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ▼                           ▼
┌─────────────────────────────┐  ┌─────────────────────────────┐
│   API Integration Tests     │  │  AI Provider Tests          │
├─────────────────────────────┤  ├─────────────────────────────┤
│  • Health check             │  │  • Anthropic integration    │
│  • Persona CRUD             │  │  • OpenAI integration       │
│  • Image upload             │  │  • Response validation      │
│  • Post generation          │  │  • Error handling           │
│  • Error handling           │  │                             │
│  • Full workflows           │  │                             │
└─────────────────────────────┘  └─────────────────────────────┘
                │                           │
                └─────────────┬─────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Application Under Test                    │
├─────────────────────────────────────────────────────────────┤
│  Express Server (server.js)                                 │
│  • API Endpoints                                            │
│  • File Storage                                             │
│  • AI Provider Integration                                  │
│  • Error Handling                                           │
└─────────────────────────────────────────────────────────────┘
```

## 📁 File Structure

```
masalaMilesMoves/
├── backend/
│   ├── __tests__/
│   │   ├── integration/
│   │   │   ├── api.integration.test.js          # API endpoint tests
│   │   │   └── ai-providers.integration.test.js # AI provider tests
│   │   ├── unit/                                 # (Reserved for unit tests)
│   │   └── setup.js                              # Test setup/teardown
│   ├── data/
│   │   └── persona.json                          # Test data storage
│   ├── jest.config.js                            # Unit test config
│   ├── jest.integration.config.js                # Integration test config
│   ├── server.js                                 # Express application
│   └── package.json                              # Dependencies & scripts
└── ...

Daytons/ (root)
├── runIntegrationTests.ts                        # Daytona test runner
├── test-integration.sh                           # Shell script wrapper
├── test-integration.bat                          # Windows script wrapper
└── package.json                                  # Root dependencies
```

## 🔧 Test Configuration

### Jest Integration Config

**File:** `backend/jest.integration.config.js`

```javascript
module.exports = {
  testEnvironment: 'node',              // Run in Node.js environment
  testMatch: [
    '**/__tests__/integration/**/*.test.js'  // Match integration tests
  ],
  collectCoverageFrom: [
    'server.js',                        // Collect coverage from server
    '!**/__tests__/**',                 // Exclude tests
    '!node_modules/**'                  // Exclude dependencies
  ],
  coverageThreshold: {
    global: {
      statements: 70,                   // 70% statement coverage
      branches: 60,                     // 60% branch coverage
      functions: 70,                    // 70% function coverage
      lines: 70                         // 70% line coverage
    }
  },
  setupFilesAfterEnv: ['<rootDir>/__tests__/setup.js'],
  testTimeout: 30000                    // 30 second timeout
};
```

### Test Environment Variables

```bash
# Required for Daytona container tests
DAYTONA_API_KEY=your_daytona_api_key

# Optional - only if testing real AI APIs
ANTHROPIC_API_KEY=sk-ant-xxxxx
OPENAI_API_KEY=sk-xxxxx

# Test configuration
NODE_ENV=test
RUN_LIVE_API_TESTS=false  # Set to 'true' for real API calls
```

## 🎯 Test Categories

### 1. API Integration Tests

**File:** `api.integration.test.js`

**Purpose:** Validate HTTP API endpoints

**Test Scenarios:**

#### Health Check (`GET /api/health`)
```javascript
✓ Returns 200 OK
✓ Returns proper JSON structure
✓ Indicates API key availability
```

#### Persona Management
```javascript
GET /api/persona
✓ Returns empty persona initially
✓ Returns saved persona after save
✓ Handles file read errors

POST /api/persona
✓ Saves persona successfully
✓ Updates existing persona
✓ Handles empty persona
✓ Persists to filesystem
✓ Maintains state across requests
```

#### Post Generation (`POST /api/generate`)
```javascript
✓ Rejects requests without image
✓ Accepts multipart/form-data uploads
✓ Handles different image types (PNG, JPG, GIF)
✓ Returns error for missing API keys
✓ Validates response format
```

#### Error Handling
```javascript
✓ Returns 404 for unknown endpoints
✓ Returns 400 for malformed JSON
✓ Handles missing required fields
✓ Supports CORS preflight requests
```

#### Full Workflows
```javascript
✓ Complete save-retrieve-update cycle
✓ State persistence across requests
✓ Multiple sequential operations
```

**Tools Used:**
- `supertest` - HTTP assertion library
- `jest` - Test framework
- `fs.promises` - File system operations

### 2. AI Provider Tests

**File:** `ai-providers.integration.test.js`

**Purpose:** Validate AI provider integrations

**Test Scenarios:**

#### Anthropic Integration
```javascript
✓ Throws error when API key missing
✓ Rejects placeholder API keys
✓ Throws error with invalid API key
✓ (Optional) Validates real API response
```

#### OpenAI Integration
```javascript
✓ Constructs proper request format
✓ Handles invalid API keys
✓ (Optional) Validates real API response
```

#### Response Validation
```javascript
✓ Validates JSON structure
✓ Validates field types
✓ Validates hashtag format
✓ Ensures required fields present
```

**Design Decision:** Tests are designed to run WITHOUT real API keys by default. Real API calls are opt-in via `RUN_LIVE_API_TESTS=true`.

## 🔄 Test Lifecycle

### Setup Phase
```javascript
beforeAll(async () => {
  // Create test directories
  await fs.mkdir(testDataDir, { recursive: true });
});
```

### Test Execution
```javascript
it('should do something', async () => {
  // Arrange: Set up test data
  const testData = prepareTestData();
  
  // Act: Execute operation
  const result = await performOperation(testData);
  
  // Assert: Verify expectations
  expect(result).toMatchExpectedOutcome();
});
```

### Cleanup Phase
```javascript
afterEach(async () => {
  // Clean up test data
  await fs.writeFile(testPersonaFile, JSON.stringify({ persona: '' }));
});
```

## 🐳 Daytona Container Integration

### Workflow

1. **Create Sandbox**
   ```typescript
   const sandbox = await daytona.create({
     language: 'typescript',
     async: true
   });
   ```

2. **Upload Files**
   ```typescript
   await uploadDirectory(localPath, remotePath);
   ```

3. **Install Dependencies**
   ```typescript
   await sandbox.process.executeCommand(
     `cd ${backendPath} && npm install`
   );
   ```

4. **Run Tests**
   ```typescript
   await sandbox.process.executeCommand(
     `cd ${backendPath} && npm run test:integration`
   );
   ```

5. **Cleanup**
   ```typescript
   await daytona.remove(sandbox);
   ```

### Error Handling

```typescript
try {
  // Run tests
} catch (error) {
  console.error('Test failed:', error);
  process.exitCode = 1;
} finally {
  // Always cleanup sandbox
  await cleanup();
}
```

## 📊 Code Coverage

### Coverage Reports

Generated by Jest with `--coverage` flag:

```
File         | % Stmts | % Branch | % Funcs | % Lines |
-------------|---------|----------|---------|---------|
server.js    |   78.45 |    65.22 |   80.00 |   77.89 |
-------------|---------|----------|---------|---------|
```

### Coverage Thresholds

```javascript
coverageThreshold: {
  global: {
    statements: 70,   // Minimum 70% statements covered
    branches: 60,     // Minimum 60% branches covered
    functions: 70,    // Minimum 70% functions covered
    lines: 70        // Minimum 70% lines covered
  }
}
```

### Coverage Collection

- ✅ Includes: `server.js`
- ❌ Excludes: Test files, node_modules
- 📊 Reports: HTML, JSON, text formats

## 🔒 Security Considerations

### API Key Handling

1. **Never commit API keys**
   ```bash
   # .gitignore includes:
   .env
   **/.env
   ```

2. **Tests work without keys**
   - Most tests use mocked responses
   - Real API calls are opt-in only

3. **Key validation**
   ```javascript
   if (!process.env.ANTHROPIC_API_KEY) {
     throw new Error('API key not configured');
   }
   ```

### Test Data

1. **Minimal test images**
   - 1x1 pixel PNG (smallest valid image)
   - Base64 encoded
   - No real user data

2. **Temporary storage**
   - Tests clean up after themselves
   - No persistent test data
   - Isolated test environments

3. **No sensitive data**
   - All test data is synthetic
   - No real user information
   - No production data

## 🚀 Performance Considerations

### Test Execution Speed

- **Target:** < 10 seconds for full suite
- **Current:** ~5 seconds locally
- **Daytona:** ~1-2 minutes (includes setup)

### Optimization Strategies

1. **Parallel execution**
   ```javascript
   jest --maxWorkers=4  // Run tests in parallel
   ```

2. **Minimal test data**
   - 1x1 pixel images instead of full-size
   - Short test strings
   - Minimal personas

3. **Conditional API calls**
   ```javascript
   if (process.env.RUN_LIVE_API_TESTS === 'true') {
     // Only run expensive tests when needed
   }
   ```

4. **Timeout management**
   ```javascript
   testTimeout: 30000  // 30s timeout for API calls
   ```

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Integration Tests

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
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
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/coverage-final.json
```

## 📈 Future Enhancements

### Planned Improvements

1. **Database Integration**
   - Add tests for database storage
   - Test migrations
   - Test data integrity

2. **Performance Tests**
   - Load testing
   - Stress testing
   - Benchmark comparisons

3. **E2E Tests**
   - Full browser automation
   - Frontend + backend integration
   - User journey testing

4. **Visual Regression**
   - Screenshot comparisons
   - UI consistency checks

5. **Security Testing**
   - Vulnerability scanning
   - Penetration testing
   - OWASP compliance checks

## 🔗 Related Documentation

- [INTEGRATION_TESTS.md](./INTEGRATION_TESTS.md) - Full test documentation
- [QUICKSTART_TESTS.md](./QUICKSTART_TESTS.md) - Quick start guide
- [README.md](./README.md) - Project documentation
- [DEPLOYMENT_SUCCESS.md](./DEPLOYMENT_SUCCESS.md) - Deployment guide

## 📚 References

- [Jest Documentation](https://jestjs.io/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Daytona SDK](https://github.com/daytonaio/sdk)
- [Express.js Testing](https://expressjs.com/en/guide/testing.html)
