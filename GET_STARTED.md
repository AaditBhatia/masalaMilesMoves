# Instagram Post Generator - Ready to Use! 🚀

Your full-stack web application is ready! Here's everything you need to know:

## What You Got

A complete, production-ready web application with:

✅ **Backend Server** (Node.js/Express)
   - Handles image uploads
   - Manages API calls to Anthropic/OpenAI
   - Stores your persona persistently
   - Runs on port 3001

✅ **Frontend App** (React/Vite)
   - Modern, responsive UI
   - Image upload with preview
   - Persona editor with auto-save
   - AI provider selection (Claude or GPT-4)
   - One-click copy to clipboard
   - Runs on port 3000

✅ **Features**
   - Persistent persona storage (saved to file)
   - Support for both Anthropic Claude and OpenAI GPT-4
   - Beautiful gradient UI with Tailwind CSS
   - Automatic caption, hashtag, and CTA generation

## File Structure

```
instagram-generator/
├── QUICKSTART.md          ← Start here!
├── README.md              ← Full documentation
├── start.sh               ← Run this (macOS/Linux)
├── start.bat              ← Run this (Windows)
├── backend/
│   ├── server.js          ← Express API server
│   ├── package.json       
│   ├── .env.example       ← Copy to .env and add keys
│   └── data/              ← Auto-created for storage
└── frontend/
    ├── src/
    │   ├── App.jsx        ← Main React component
    │   └── ...
    ├── package.json
    └── vite.config.js
```

## Quick Start (3 Steps!)

### 1️⃣ Install Dependencies
```bash
cd instagram-generator/backend
npm install

cd ../frontend
npm install
cd ..
```

### 2️⃣ Add Your API Key
```bash
cd backend
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY or OPENAI_API_KEY
```

### 3️⃣ Run the App
```bash
./start.sh          # macOS/Linux
# or
start.bat           # Windows
```

Then open http://localhost:3000

## Get Your API Keys

**Anthropic (Recommended):**
- Go to https://console.anthropic.com
- Create an account
- Get your API key
- Add to `.env` as: `ANTHROPIC_API_KEY=sk-ant-xxxxx`

**OpenAI (Alternative):**
- Go to https://platform.openai.com
- Create an account
- Get your API key
- Add to `.env` as: `OPENAI_API_KEY=sk-xxxxx`

## How to Use

1. **Define Your Persona** (one time):
   - "Software engineer and chess master, sharing technical insights and chess strategy, educational and inspiring tone, audience of developers and chess enthusiasts"
   - Click Save

2. **Generate Posts**:
   - Upload any image
   - Click "Generate Post"
   - Copy to clipboard
   - Paste into Instagram!

## Tech Stack

**Frontend:**
- React 18 with hooks
- Vite (blazing fast dev server)
- Tailwind CSS (utility-first styling)
- Lucide React (beautiful icons)

**Backend:**
- Express.js
- Multer (file uploads)
- JSON file storage (simple & reliable)
- CORS enabled

**AI:**
- Anthropic Claude Sonnet 4 (vision + text)
- OpenAI GPT-4o (vision + text)

## What Makes This Special

🎯 **Persona Memory**: Your content style is saved and reused automatically
🤖 **Dual AI Support**: Choose between Claude or GPT-4
📱 **Mobile Ready**: Responsive design works on all devices
⚡ **Fast**: Vite dev server + optimized React
💾 **Persistent**: Your persona survives app restarts
🎨 **Beautiful**: Modern gradient UI with smooth animations

## Next Steps

1. Read QUICKSTART.md for immediate setup
2. Check README.md for full documentation
3. Customize the persona to match your brand
4. Start generating amazing Instagram posts!

## Future Ideas

Want to enhance it? Easy additions:
- Save post history
- Multiple persona profiles
- Direct Instagram posting (via API)
- Post scheduling
- Analytics dashboard
- Template library

Enjoy your new Instagram content generator! 🎉
