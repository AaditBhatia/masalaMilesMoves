# Masala Miles Moves - Vercel Deployment Guide

## Prerequisites

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

## Deployment Steps

### 1. Navigate to the project directory
```bash
cd masalaMilesMoves
```

### 2. Deploy to Vercel

For the first deployment (staging):
```bash
vercel
```

For production deployment:
```bash
vercel --prod
```

### 3. Configure Environment Variables

After deployment, add your API keys in the Vercel dashboard:

1. Go to your project in Vercel
2. Navigate to Settings → Environment Variables
3. Add the following variables:

**Required (at least one):**
- `ANTHROPIC_API_KEY` - Your Anthropic API key for Claude
- `OPENAI_API_KEY` - Your OpenAI API key for GPT-4

**Optional:**
- `PORT` - Default is 3001 (not needed for Vercel)

Alternatively, you can set environment variables via CLI:
```bash
vercel env add ANTHROPIC_API_KEY
vercel env add OPENAI_API_KEY
```

### 4. Redeploy after adding environment variables
```bash
vercel --prod
```

## Project Structure for Vercel

```
masalaMilesMoves/
├── api/                    # Serverless functions
│   ├── index.js           # Main API handler
│   └── package.json       # API dependencies
├── frontend/              # React frontend
│   ├── src/
│   ├── dist/              # Build output (generated)
│   └── package.json
├── vercel.json            # Vercel configuration
└── .vercelignore          # Files to ignore during deployment
```

## Key Changes for Vercel Deployment

1. **Serverless API**: The backend is converted to a serverless function in `/api`
2. **In-memory storage**: Persona data is stored in-memory (resets on function cold starts)
3. **Environment variables**: API keys are configured in Vercel dashboard
4. **Single deployment**: Frontend and backend deploy together

## Testing Your Deployment

After deployment, Vercel will provide a URL like:
- Staging: `https://masala-miles-moves-xxx.vercel.app`
- Production: `https://your-custom-domain.vercel.app`

Test the API health check:
```
https://your-deployment-url.vercel.app/api/health
```

## Troubleshooting

### API errors
- Check that environment variables are set in Vercel dashboard
- Check function logs in Vercel dashboard

### Build failures
- Ensure all dependencies are listed in package.json files
- Check build logs in Vercel dashboard

### Frontend not loading
- Verify the build succeeded in Vercel logs
- Check the outputDirectory setting in vercel.json

## Local Development

To continue local development:
```bash
# Terminal 1 - Backend
cd backend
npm install
npm start

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## Custom Domain

To add a custom domain:
1. Go to your project in Vercel dashboard
2. Navigate to Settings → Domains
3. Add your domain and follow DNS configuration instructions

## Limitations

**Important Note:** The Vercel deployment uses in-memory storage for persona data. This means:
- Persona data will be lost when the serverless function goes cold
- For production use, consider using a database (e.g., Vercel KV, PostgreSQL, MongoDB)

To add persistent storage, you would need to:
1. Set up a database service
2. Update the `/api/index.js` file to use database instead of in-memory storage
3. Add database connection string to environment variables
