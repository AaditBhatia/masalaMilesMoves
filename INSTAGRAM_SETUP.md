# Instagram Upload Automation Setup Guide

This guide will help you set up automated Instagram uploads for your masalaMilesMoves application.

## Overview

The Instagram automation workflow allows you to:
- **Automatically post to Instagram** using AI-generated captions
- **Schedule posts** to go live at specific times
- **Manually trigger uploads** via GitHub Actions
- **Use API endpoints** to upload directly from your application

## Prerequisites

Before setting up Instagram automation, you need:

1. **Instagram Business Account** (or Creator Account)
2. **Facebook Page** connected to your Instagram account
3. **Facebook Developer Account**
4. **Meta App** with Instagram Graph API permissions

---

## Step 1: Set Up Facebook Developer App

### 1.1 Create a Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click **"My Apps"** → **"Create App"**
3. Select **"Business"** as the app type
4. Fill in your app details:
   - **App Name**: masalaMilesMoves (or your choice)
   - **Contact Email**: Your email
5. Click **"Create App"**

### 1.2 Add Instagram Graph API

1. In your app dashboard, scroll to **"Add Products"**
2. Find **"Instagram"** and click **"Set Up"**
3. This adds Instagram Graph API to your app

### 1.3 Configure Basic Settings

1. Go to **Settings** → **Basic**
2. Add your **App Domains** (if hosting online)
3. Add a **Privacy Policy URL** (required for public apps)
4. Save changes

---

## Step 2: Get Instagram Business Account ID

### 2.1 Connect Your Facebook Page

1. Make sure your Instagram account is:
   - Converted to a **Business Account** or **Creator Account**
   - Connected to a **Facebook Page**

   To connect:
   - Go to Instagram → Settings → Account → Linked Accounts
   - Link your Facebook Page

### 2.2 Get Your Account ID

Use the Graph API Explorer:

1. Go to [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Select your app from the dropdown
3. Click **"Generate Access Token"**
4. Grant permissions: `instagram_basic`, `instagram_content_publish`, `pages_read_engagement`
5. Run this query:
   ```
   me?fields=accounts{instagram_business_account}
   ```
6. Copy the `instagram_business_account.id` - this is your **INSTAGRAM_ACCOUNT_ID**

---

## Step 3: Get Long-Lived Access Token

Access tokens expire, so you need a long-lived token (valid for 60 days).

### 3.1 Get Short-Lived Token

1. In Graph API Explorer, generate a token with these permissions:
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_read_engagement`
   - `pages_show_list`
2. Copy the token (this is your short-lived token)

### 3.2 Exchange for Long-Lived Token

Run this command (replace placeholders):

```bash
curl -X GET "https://graph.facebook.com/v18.0/oauth/access_token?\
grant_type=fb_exchange_token&\
client_id=YOUR_APP_ID&\
client_secret=YOUR_APP_SECRET&\
fb_exchange_token=YOUR_SHORT_LIVED_TOKEN"
```

The response contains your **long-lived access token**.

### 3.3 Get Page Access Token (Recommended)

For even longer validity, get a Page Access Token:

```bash
curl -X GET "https://graph.facebook.com/v18.0/me/accounts?\
access_token=YOUR_LONG_LIVED_TOKEN"
```

Find your page in the response and copy its `access_token` - this is your **INSTAGRAM_ACCESS_TOKEN**.

---

## Step 4: Configure Environment Variables

### 4.1 Local Development

1. Copy the example environment file:
   ```bash
   cp backend/.env.example backend/.env
   ```

2. Edit `backend/.env` and add your Instagram credentials:
   ```env
   # Existing keys
   ANTHROPIC_API_KEY=your_anthropic_api_key
   OPENAI_API_KEY=your_openai_api_key

   # Instagram Configuration
   INSTAGRAM_ACCESS_TOKEN=your_page_access_token_here
   INSTAGRAM_ACCOUNT_ID=your_instagram_business_account_id_here
   ```

### 4.2 GitHub Actions (for automated workflows)

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **"New repository secret"** and add:
   - `INSTAGRAM_ACCESS_TOKEN`: Your Page Access Token
   - `INSTAGRAM_ACCOUNT_ID`: Your Instagram Business Account ID
   - `ANTHROPIC_API_KEY`: Your Anthropic API key (for AI generation)
   - `OPENAI_API_KEY`: Your OpenAI API key (optional)

---

## Step 5: Using the Instagram Automation

### Option 1: GitHub Actions Workflow

#### Manual Upload

1. Go to **Actions** tab in your GitHub repository
2. Select **"Instagram Auto Upload"** workflow
3. Click **"Run workflow"**
4. Fill in:
   - **Image path**: Path to image in repo (e.g., `assets/post1.jpg`)
   - **Description**: Context for AI caption generation
5. Click **"Run workflow"**

#### Scheduled Upload

The workflow runs automatically daily at 9 AM UTC. To customize:

Edit `.github/workflows/instagram-upload.yml`:
```yaml
schedule:
  - cron: '0 9 * * *'  # Change time here (UTC)
```

### Option 2: API Endpoint

Upload directly from your application:

```javascript
const formData = new FormData();
formData.append('image', imageFile);
formData.append('persona', personaText);
formData.append('description', 'Photo context');
formData.append('provider', 'anthropic'); // or 'openai'
formData.append('imageUrl', 'https://your-cdn.com/image.jpg'); // Must be publicly accessible

const response = await fetch('http://localhost:3001/api/instagram/upload', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log('Posted to Instagram:', result.postId);
```

**Important**: The `imageUrl` must be a publicly accessible URL. You'll need to:
1. Upload the image to a CDN (Cloudinary, AWS S3, etc.)
2. Use that public URL in the API call

### Option 3: Command Line Script

Run the upload script directly:

```bash
cd backend
node scripts/upload-to-instagram.js path/to/image.jpg "Optional description"
```

Check logs in `backend/logs/` for upload status.

---

## Step 6: Verify Setup

Test your configuration:

1. **Check API Status**:
   ```bash
   curl http://localhost:3001/api/instagram/status
   ```

   Should return:
   ```json
   {
     "configured": true,
     "hasAccessToken": true,
     "hasAccountId": true
   }
   ```

2. **Health Check**:
   ```bash
   curl http://localhost:3001/api/health
   ```

---

## Important Notes & Limitations

### Instagram Graph API Requirements

1. **Public URL Required**: Instagram Graph API requires images to be hosted at a publicly accessible URL
   - You cannot upload images directly from local storage
   - Use a CDN service like Cloudinary, AWS S3, or Imgur

2. **Image Requirements**:
   - Format: JPG, PNG
   - Aspect ratio: Between 4:5 and 1.91:1
   - Max file size: 8 MB
   - Min resolution: 600px

3. **Rate Limits**:
   - 25 posts per day per Instagram account
   - API calls are subject to Facebook's rate limiting

4. **Account Type**:
   - Must be an Instagram Business or Creator account
   - Personal accounts are NOT supported

### Token Expiration

- **Page Access Tokens** expire after 60 days
- Set up a reminder to refresh your token every 2 months
- Consider implementing automatic token refresh in production

### Content Guidelines

All posts must comply with:
- [Instagram Community Guidelines](https://help.instagram.com/477434105621119)
- [Facebook Platform Terms](https://developers.facebook.com/terms/)
- Violations may result in API access being revoked

---

## Troubleshooting

### Error: "Instagram credentials not configured"

**Solution**: Make sure you've added `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_ACCOUNT_ID` to your `.env` file or GitHub Secrets.

### Error: "Failed to create media container"

**Possible causes**:
1. **Image URL not publicly accessible** - Test the URL in a browser
2. **Invalid access token** - Regenerate your token
3. **Account not a Business account** - Convert to Business/Creator account
4. **Image doesn't meet requirements** - Check size, format, aspect ratio

### Error: "Invalid access token"

**Solution**:
1. Generate a new long-lived token (see Step 3)
2. Make sure you're using a Page Access Token, not a User Access Token
3. Verify the token has required permissions

### Token expired

**Solution**: Access tokens expire after 60 days. Follow Step 3 to generate a new token.

### Workflow not running

**Solution**:
1. Check that GitHub Actions are enabled for your repository
2. Verify you've added all required secrets
3. Check the Actions tab for error messages

---

## CDN Setup (Required for Image Uploads)

Since Instagram requires publicly accessible URLs, here are some options:

### Option 1: Cloudinary (Recommended)

```bash
npm install cloudinary
```

```javascript
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: 'YOUR_CLOUD_NAME',
  api_key: 'YOUR_API_KEY',
  api_secret: 'YOUR_API_SECRET'
});

// Upload image
const result = await cloudinary.uploader.upload(imageBuffer, {
  resource_type: 'image'
});

const publicUrl = result.secure_url;
```

### Option 2: AWS S3

```bash
npm install @aws-sdk/client-s3
```

```javascript
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const s3Client = new S3Client({ region: 'us-east-1' });

await s3Client.send(new PutObjectCommand({
  Bucket: 'your-bucket',
  Key: 'image.jpg',
  Body: imageBuffer,
  ACL: 'public-read'
}));

const publicUrl = `https://your-bucket.s3.amazonaws.com/image.jpg`;
```

### Option 3: Imgur

```javascript
const response = await fetch('https://api.imgur.com/3/image', {
  method: 'POST',
  headers: {
    'Authorization': 'Client-ID YOUR_CLIENT_ID'
  },
  body: imageBuffer
});

const data = await response.json();
const publicUrl = data.data.link;
```

---

## Advanced Configuration

### Custom Scheduling

Edit `.github/workflows/instagram-upload.yml` to change the schedule:

```yaml
schedule:
  # Run every day at 9 AM UTC
  - cron: '0 9 * * *'

  # Run twice a day (9 AM and 5 PM UTC)
  - cron: '0 9,17 * * *'

  # Run every Monday at 10 AM UTC
  - cron: '0 10 * * 1'
```

### Multiple Posts Queue

Create a queue system by storing pending posts in a database or JSON file, then processing them in the scheduled workflow.

### Webhook Notifications

Get notified when posts are published:

```javascript
// Add to your Instagram upload endpoint
await fetch('https://your-webhook-url.com/notify', {
  method: 'POST',
  body: JSON.stringify({
    postId: publishData.id,
    timestamp: new Date().toISOString()
  })
});
```

---

## Security Best Practices

1. **Never commit tokens** to your repository
2. **Use environment variables** for all sensitive data
3. **Rotate tokens regularly** (every 60 days minimum)
4. **Limit token permissions** to only what's needed
5. **Monitor API usage** in Facebook Developer Console
6. **Enable 2FA** on your Facebook/Instagram accounts

---

## Support & Resources

- [Instagram Graph API Documentation](https://developers.facebook.com/docs/instagram-api/)
- [Facebook Graph API Explorer](https://developers.facebook.com/tools/explorer/)
- [Instagram Content Publishing Guide](https://developers.facebook.com/docs/instagram-api/guides/content-publishing)
- [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/)

---

## Next Steps

After setting up Instagram automation:

1. Test with a sample image
2. Set up a CDN for image hosting
3. Configure your posting schedule
4. Monitor your first automated posts
5. Adjust persona and prompts for better captions

Happy automating! 🚀
