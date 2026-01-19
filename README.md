# Instagram Post Generator

A full-stack web application that uses AI to automatically generate Instagram captions, hashtags, and calls-to-action based on your uploaded images and content persona.

## Features

- 📸 Image upload with preview
- 🎨 Persistent persona/brand voice storage
- 🤖 AI-powered content generation (supports both Anthropic Claude and OpenAI GPT-4)
- 📋 One-click copy to clipboard
- 💾 Automatic persona saving
- 🎯 Personalized captions, hashtags, and CTAs
- 📱 **Instagram Graph API integration** - Publish directly to Instagram!

## Tech Stack

**Frontend:**
- React with Vite
- Tailwind CSS
- Lucide React icons

**Backend:**
- Node.js with Express
- File-based storage (JSON)
- Support for Anthropic and OpenAI APIs

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- An API key from either:
  - Anthropic (https://console.anthropic.com)
  - OpenAI (https://platform.openai.com)
- **Optional:** For Instagram publishing, you'll need:
  - A Facebook Developer account
  - An Instagram Business Account
  - See [INSTAGRAM_SETUP.md](INSTAGRAM_SETUP.md) for detailed setup instructions

## Installation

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

# Optional: Instagram Graph API (for direct publishing)
# See INSTAGRAM_SETUP.md for detailed instructions
INSTAGRAM_APP_ID=your_app_id_here
INSTAGRAM_APP_SECRET=your_app_secret_here
INSTAGRAM_REDIRECT_URI=http://localhost:3001/api/instagram/callback
INSTAGRAM_USER_ID=your_instagram_user_id_here
INSTAGRAM_ACCESS_TOKEN=your_access_token_here
```

### 4. Set up the Frontend

```bash
cd ../frontend
npm install
```

## Running the Application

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

1. **Open the app** - Navigate to `http://localhost:3000` in your browser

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

5. **Copy or publish**:
   - Review the generated caption, hashtags, and CTA
   - Click "Copy All" to copy everything to clipboard
   - **Or** click "Publish" to post directly to Instagram (requires Instagram setup)

## Settings

Click the settings icon (⚙️) to:
- Switch between Anthropic (Claude) and OpenAI (GPT-4)

## File Structure

```
instagram-generator/
├── backend/
│   ├── server.js          # Express server
│   ├── instagramService.js # Instagram Graph API service
│   ├── package.json       # Backend dependencies
│   ├── .env.example       # Environment variables template
│   └── data/              # Storage for persona (auto-created)
│       └── persona.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main React component
│   │   ├── main.jsx       # React entry point
│   │   └── index.css      # Tailwind styles
│   ├── index.html         # HTML template
│   ├── package.json       # Frontend dependencies
│   ├── vite.config.js     # Vite configuration
│   ├── tailwind.config.js # Tailwind configuration
│   └── postcss.config.js  # PostCSS configuration
├── README.md              # Main documentation
└── INSTAGRAM_SETUP.md     # Instagram API setup guide
```

## API Endpoints

### Backend API

- `GET /api/health` - Check API status and available providers
- `GET /api/persona` - Get saved persona
- `POST /api/persona` - Save persona
- `POST /api/generate` - Generate Instagram post
- `GET /api/instagram/account` - Get Instagram account info
- `GET /api/instagram/auth-url` - Get OAuth authorization URL
- `GET /api/instagram/callback` - OAuth callback handler
- `POST /api/instagram/publish` - Publish post to Instagram

## Troubleshooting

### Backend won't start
- Make sure you have a `.env` file with valid API keys
- Check that port 3001 is not in use
- Run `npm install` in the backend directory

### Frontend won't start
- Check that port 3000 is not in use
- Run `npm install` in the frontend directory
- Make sure the backend is running

### API errors
- Verify your API key is correct in `.env`
- Check your API quota/credits
- Look at the browser console and server logs for details

### Persona not saving
- Check backend logs for errors
- Ensure the `backend/data` directory has write permissions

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
- [x] Instagram API integration for direct posting ✅
- [ ] Analytics on post performance
- [ ] Template library
- [ ] Scheduling functionality
- [ ] Image editing/filters
- [ ] Support for Instagram Stories and Reels
- [ ] Automatic token refresh

## License

MIT

## Support

If you encounter any issues or have questions, please check:
1. That your API keys are valid
2. That both backend and frontend are running
3. Browser console for error messages
4. Backend terminal for server logs
