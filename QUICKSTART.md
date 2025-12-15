# Quick Start Guide

Get your Instagram Post Generator running in 5 minutes!

## Step 1: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

## Step 2: Add Your API Key

```bash
# Copy the example env file
cd backend
cp .env.example .env
```

Edit `backend/.env` and add your API key:

**For Anthropic (Claude):**
```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx
```

**OR for OpenAI:**
```env
OPENAI_API_KEY=sk-xxxxxxxxxxxxx
```

Get your keys here:
- Anthropic: https://console.anthropic.com
- OpenAI: https://platform.openai.com

## Step 3: Run the App

From the `instagram-generator` directory:

**macOS/Linux:**
```bash
./start.sh
```

**Windows:**
```bash
start.bat
```

**OR run manually in two terminals:**

Terminal 1 (Backend):
```bash
cd backend
npm start
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

## Step 4: Use the App

1. Open http://localhost:3000
2. Set your persona (e.g., "Tech professional, educational tone, developer audience")
3. Upload an image
4. Click "Generate Post"
5. Copy and paste into Instagram!

## Troubleshooting

**Error: "API key not configured"**
- Make sure you created `.env` file in the `backend` folder
- Check that your API key is correct

**Port already in use:**
- Backend (3001): Change `PORT=3002` in `.env`
- Frontend (3000): The app will suggest an alternative port

**Need help?**
Check the full README.md for detailed instructions.
