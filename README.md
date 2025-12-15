# Instagram Post Generator

A full-stack web application that uses AI to automatically generate Instagram captions, hashtags, and calls-to-action based on your uploaded images and content persona.

## Features

- 📸 Image upload with preview
- 🎨 Persistent persona/brand voice storage
- 🤖 AI-powered content generation (supports both Anthropic Claude and OpenAI GPT-4)
- 📋 One-click copy to clipboard
- 💾 Automatic persona saving
- 🎯 Personalized captions, hashtags, and CTAs
- 🚀 **NEW:** Automated Instagram uploads via GitHub Actions
- 📅 **NEW:** Scheduled posting support
- 🔗 **NEW:** Direct Instagram API integration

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
├── backend/
│   ├── server.js          # Express server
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
└── README.md
```

## API Endpoints

### Backend API

- `GET /api/health` - Check API status and available providers
- `GET /api/persona` - Get saved persona
- `POST /api/persona` - Save persona
- `POST /api/generate` - Generate Instagram post
- `POST /api/instagram/upload` - Upload post directly to Instagram
- `GET /api/instagram/status` - Check Instagram API configuration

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

## Instagram Automation

This project now includes automated Instagram upload capabilities! See the [Instagram Setup Guide](INSTAGRAM_SETUP.md) for detailed instructions on:

- Setting up Instagram Graph API credentials
- Configuring automated uploads via GitHub Actions
- Using the API to post directly to Instagram
- Scheduling posts for specific times

Quick start:
1. Follow the setup guide in `INSTAGRAM_SETUP.md`
2. Add Instagram credentials to `.env` or GitHub Secrets
3. Use GitHub Actions or API endpoints to automate your posts

## Future Enhancements

- [ ] Save post history
- [ ] Multiple persona profiles
- [x] Instagram API integration for direct posting
- [ ] Analytics on post performance
- [ ] Template library
- [x] Scheduling functionality
- [ ] Image editing/filters

## License

MIT

## Support

If you encounter any issues or have questions, please check:
1. That your API keys are valid
2. That both backend and frontend are running
3. Browser console for error messages
4. Backend terminal for server logs
