# Quick Start: Integration Tests

Get your integration tests running in under 5 minutes!

## 🚀 Quick Start (Daytona Container)

```bash
# 1. Make sure you're in the Daytons directory
cd /path/to/Daytons

# 2. Run tests in Daytona container
npm run integration-tests
```

That's it! The tests will run in a fresh Daytona container.

## ⚡ Quick Start (Local)

```bash
# 1. Navigate to backend
cd masalaMilesMoves/backend

# 2. Install dependencies (first time only)
npm install

# 3. Run tests
npm run test:integration
```

## 📋 Prerequisites

### For Daytona Container Tests
- ✅ `DAYTONA_API_KEY` in your `.env` file
- ✅ Internet connection
- ✅ Dependencies installed in Daytons directory (`npm install`)

### For Local Tests
- ✅ Node.js installed (v16+)
- ✅ Dependencies installed (`npm install`)

## 🎯 Common Commands

```bash
# Run all integration tests
npm run test:integration

# Run specific test file
npm test -- __tests__/integration/api.integration.test.js

# Run with watch mode (auto-rerun on changes)
npm run test:integration:watch

# Run with coverage report
npm run test:integration:coverage

# Run all tests (unit + integration)
npm run test:all
```

## 📊 What Gets Tested?

✅ **API Endpoints**
- Health check
- Persona save/retrieve
- Image upload
- Post generation

✅ **AI Providers**
- Anthropic Claude
- OpenAI GPT-4

✅ **Error Handling**
- Invalid inputs
- Missing files
- Bad API keys

✅ **Full Workflows**
- Complete user journeys
- State management

## ✅ Expected Output

Success looks like this:

```
PASS  __tests__/integration/api.integration.test.js
PASS  __tests__/integration/ai-providers.integration.test.js

Test Suites: 2 passed, 2 total
Tests:       23 passed, 23 total
Time:        5.234s
```

## ❌ Common Issues

### "DAYTONA_API_KEY is required"

**Solution:**
```bash
# Add to .env file
echo "DAYTONA_API_KEY=your_key_here" >> .env
```

### "Cannot find module 'supertest'"

**Solution:**
```bash
cd masalaMilesMoves/backend
npm install
```

### Tests timeout

**Solution:**
- Check internet connection
- Increase timeout in jest config
- Try running locally first

### "Permission denied" on files

**Solution:**
```bash
chmod 755 masalaMilesMoves/backend/data
```

## 🔧 Environment Variables

Optional - most tests work without these:

```bash
# In masalaMilesMoves/backend/.env

# Only needed if you want to test real API calls
ANTHROPIC_API_KEY=sk-ant-xxxxx
OPENAI_API_KEY=sk-xxxxx

# Enable real API testing (will use API credits)
RUN_LIVE_API_TESTS=false  # Keep false for regular testing
```

## 📚 Learn More

- **Full Documentation:** [INTEGRATION_TESTS.md](./INTEGRATION_TESTS.md)
- **Architecture Details:** [TEST_ARCHITECTURE.md](./TEST_ARCHITECTURE.md)
- **Project README:** [README.md](./README.md)

## 🎉 You're Ready!

Run the tests and see them pass:

```bash
# In Daytons directory
npm run integration-tests

# OR in backend directory
npm run test:integration
```

Happy testing! 🧪
