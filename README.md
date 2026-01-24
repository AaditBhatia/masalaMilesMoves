# Instagram Post Generator

A full-stack web application that uses AI to automatically generate Instagram captions, hashtags, and calls-to-action based on your uploaded images and content persona.

## 🚀 Live Deployment

**Production URL:** https://masala-miles-moves.vercel.app

The app is now live on Vercel! Visit the URL above to start generating Instagram posts.

## Features

- 📸 Image upload with preview
- 🎨 Persistent persona/brand voice storage
- 🤖 AI-powered content generation (supports both Anthropic Claude and OpenAI GPT-4)
- 📋 One-click copy to clipboard
- 💾 Automatic persona saving
- 🎯 Personalized captions, hashtags, and CTAs

## Tech Stack

**Frontend:**
- React with Vite
- Tailwind CSS
- Lucide React icons

**Backend:**
- Node.js with Express
- Serverless functions (Vercel)
- Support for Anthropic and OpenAI APIs

**Deployment:**
- Vercel (Frontend + Serverless API)

## Quick Links

- 🌐 **Live App:** https://masala-miles-moves.vercel.app
- 📊 **Dashboard:** https://vercel.com/aadits-projects-37caa89b/masala-miles-moves
- 📖 **Deployment Guide:** [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)
- ✅ **Deployment Success:** [DEPLOYMENT_SUCCESS.md](./DEPLOYMENT_SUCCESS.md)
- 🧪 **Integration Tests:** [INTEGRATION_TESTS.md](./INTEGRATION_TESTS.md)
- 🚀 **Quick Test Guide:** [QUICKSTART_TESTS.md](./QUICKSTART_TESTS.md)

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- An API key from either:
  - Anthropic (https://console.anthropic.com)
  - OpenAI (https://platform.openai.com)

## Local Development

### 1. Clone or download this project

```bash
cd instagram-generator
```

### 2. Set up the Backend

```bash
cd backend
npm install
```

### 3. Configure API Keys

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Edit the `.env` file and add your API key(s):

```env
# Use Anthropic (recommended)
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx

# OR use OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxx

# Optional: Change port
PORT=3001
```

### 4. Set up the Frontend

```bash
cd ../frontend
npm install
```

## Running the Application Locally

### Option 1: Run Both Services Manually

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Option 2: Use the Startup Script

From the root `instagram-generator` directory:

```bash
# On macOS/Linux
chmod +x start.sh
./start.sh

# On Windows
start.bat
```

## Usage

1. **Open the app** - Navigate to `http://localhost:3000` (local) or https://masala-miles-moves.vercel.app (production)

2. **Define your persona** (first time):
   - Describe your content style, audience, and themes
   - Click "Save" to store it for future use
   - Example: "Tech professional sharing insights about software engineering and chess, inspirational and educational tone, audience of developers and chess enthusiasts"

3. **Upload an image**:
   - Click the upload area or drag and drop
   - Supports PNG, JPG, GIF

4. **Generate your post**:
   - Click "Generate Post"
   - Wait for AI to analyze your image and create content

5. **Copy and use**:
   - Review the generated caption, hashtags, and CTA
   - Click "Copy All" to copy everything to clipboard
   - Paste into Instagram!

## Settings

Click the settings icon (⚙️) to:
- Switch between Anthropic (Claude) and OpenAI (GPT-4)

## File Structure

```
instagram-generator/
├── api/                   # Serverless functions (Vercel)
│   ├── index.js          # Main API handler
│   └── package.json      # API dependencies
├── backend/
│   ├── server.js         # Express server (for local dev)
│   ├── package.json      # Backend dependencies
│   ├── .env.example      # Environment variables template
│   └── data/             # Storage for persona (auto-created, local only)
│       └── persona.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Main React component
│   │   ├── main.jsx      # React entry point
│   │   └── index.css     # Tailwind styles
│   ├── index.html        # HTML template
│   ├── package.json      # Frontend dependencies
│   ├── vite.config.js    # Vite configuration
│   ├── tailwind.config.js # Tailwind configuration
│   └── postcss.config.js # PostCSS configuration
├── vercel.json           # Vercel deployment configuration
├── .vercelignore         # Files to ignore in deployment
├── DEPLOYMENT_SUCCESS.md # Deployment details and info
├── VERCEL_DEPLOYMENT.md  # Deployment guide
└── README.md             # This file
```

## API Endpoints

### Backend API

- `GET /api/health` - Check API status and available providers
- `GET /api/persona` - Get saved persona
- `POST /api/persona` - Save persona
- `POST /api/generate` - Generate Instagram post

## Deployment

The application is deployed on Vercel. For deployment instructions and managing the deployment:

- See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for full deployment guide
- See [DEPLOYMENT_SUCCESS.md](./DEPLOYMENT_SUCCESS.md) for current deployment status

### Quick Redeploy

```bash
cd masalaMilesMoves
vercel --prod
```

## Troubleshooting

### Backend won't start (Local)
- Make sure you have a `.env` file with valid API keys
- Check that port 3001 is not in use
- Run `npm install` in the backend directory

### Frontend won't start (Local)
- Check that port 3000 is not in use
- Run `npm install` in the frontend directory
- Make sure the backend is running

### API errors (Production)
- Verify your API key is set in Vercel dashboard
- Check your API quota/credits
- Check function logs: `vercel logs`

### Persona not persisting (Production)
- Note: Production uses in-memory storage
- Persona resets when serverless function goes cold
- See [DEPLOYMENT_SUCCESS.md](./DEPLOYMENT_SUCCESS.md) for database options

## Development

To run in development mode with auto-reload:

```bash
# Backend (with nodemon)
cd backend
npm run dev

# Frontend (with Vite HMR)
cd frontend
npm run dev
```

## Production Build

```bash
# Build frontend
cd frontend
npm run build

# The built files will be in frontend/dist
# You can serve them with any static file server
```

## Future Enhancements

- [ ] Save post history
- [ ] Multiple persona profiles
- [ ] Instagram API integration for direct posting
- [ ] Analytics on post performance
- [ ] Template library
- [ ] Scheduling functionality
- [ ] Image editing/filters
- [x] Deploy to Vercel
- [x] Add comprehensive integration tests
- [ ] Add persistent database storage

## 🧪 Testing

### Integration Tests

This project includes comprehensive integration tests that validate all API endpoints and AI provider integrations.

**Quick Start:**

```bash
# Run tests locally
cd backend
npm install
npm run test:integration

# Run tests in Daytona container
cd ..  # Back to Daytons directory
npm run integration-tests
```

**What's Tested:**
- ✅ API endpoints (health, persona, generate)
- ✅ AI provider integrations (Anthropic, OpenAI)
- ✅ File uploads and multipart/form-data handling
- ✅ Error handling and validation
- ✅ Full user workflows

**Documentation:**
- 📖 **Full Guide:** [INTEGRATION_TESTS.md](./INTEGRATION_TESTS.md)
- 🚀 **Quick Start:** [QUICKSTART_TESTS.md](./QUICKSTART_TESTS.md)
- 🏗️ **Architecture:** [TEST_ARCHITECTURE.md](./TEST_ARCHITECTURE.md)

**Test Commands:**

```bash
# Run all integration tests
npm run test:integration

# Run with watch mode
npm run test:integration:watch

# Run with coverage report
npm run test:integration:coverage

# Run all tests (unit + integration)
npm run test:all
```

## License

MIT

## Support

If you encounter any issues or have questions, please check:
1. That your API keys are valid
2. That both backend and frontend are running (local) or check Vercel logs (production)
3. Browser console for error messages
4. Backend terminal for server logs (local) or Vercel dashboard (production)
5. **For testing issues:** See [INTEGRATION_TESTS.md](./INTEGRATION_TESTS.md) troubleshooting section

**Need help with deployment?** See [DEPLOYMENT_SUCCESS.md](./DEPLOYMENT_SUCCESS.md)
**Need help with testing?** See [QUICKSTART_TESTS.md](./QUICKSTART_TESTS.md)
