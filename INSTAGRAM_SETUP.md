# Instagram Graph API Setup Guide

This guide will help you set up the Instagram Graph API to publish posts directly from the InstaPost AI application.

## Prerequisites

Before you begin, you need:
1. A Facebook Developer account
2. A Facebook Page
3. An Instagram Business Account connected to that Facebook Page

## Step 1: Create a Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click **"My Apps"** in the top right corner
3. Click **"Create App"**
4. Select **"Business"** as the app type
5. Fill in the app details:
   - **App Name**: InstaPost AI (or your preferred name)
   - **App Contact Email**: Your email address
6. Click **"Create App"**

## Step 2: Add Instagram Graph API Product

1. In your app dashboard, scroll down to **"Add Products to Your App"**
2. Find **"Instagram Graph API"** and click **"Set Up"**
3. The Instagram product will be added to your app

## Step 3: Configure Instagram Basic Display

1. In the left sidebar, go to **"Instagram" > "Basic Display"**
2. Click **"Create New App"**
3. Fill in the required fields:
   - **Display Name**: InstaPost AI
   - **Valid OAuth Redirect URIs**: `http://localhost:3001/api/instagram/callback`
   - **Deauthorize Callback URL**: `http://localhost:3001/api/instagram/deauthorize`
   - **Data Deletion Request URL**: `http://localhost:3001/api/instagram/delete`
4. Click **"Save Changes"**

## Step 4: Get Your App Credentials

1. In the left sidebar, go to **"Settings" > "Basic"**
2. Copy your **App ID** and **App Secret**
3. Add these to your `.env` file:

```env
INSTAGRAM_APP_ID=your_app_id_here
INSTAGRAM_APP_SECRET=your_app_secret_here
INSTAGRAM_REDIRECT_URI=http://localhost:3001/api/instagram/callback
```

## Step 5: Connect Your Instagram Account

### Option A: Using the OAuth Flow (Recommended)

1. Start your backend server:
   ```bash
   cd backend
   npm start
   ```

2. Start your frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Click the **"Connect Instagram"** button in the app header
4. You'll be redirected to Facebook to authorize the app
5. Select your Facebook Page that's connected to your Instagram Business Account
6. After authorization, you'll see a page with your Instagram credentials
7. Copy the `INSTAGRAM_USER_ID` and `INSTAGRAM_ACCESS_TOKEN` values
8. Add them to your `.env` file:
   ```env
   INSTAGRAM_USER_ID=your_instagram_user_id
   INSTAGRAM_ACCESS_TOKEN=your_long_lived_access_token
   ```
9. Restart your backend server

### Option B: Using Facebook Graph API Explorer

1. Go to [Facebook Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Select your app from the dropdown
3. Click **"Get Token" > "Get User Access Token"**
4. Select these permissions:
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_show_list`
   - `pages_read_engagement`
5. Click **"Generate Access Token"**
6. Copy the access token
7. Exchange it for a long-lived token using this endpoint:
   ```
   GET https://graph.facebook.com/v18.0/oauth/access_token?
     grant_type=fb_exchange_token&
     client_id={app-id}&
     client_secret={app-secret}&
     fb_exchange_token={short-lived-token}
   ```
8. Get your Instagram Business Account ID:
   ```
   GET https://graph.facebook.com/v18.0/me/accounts?access_token={access-token}
   ```
9. Then get the Instagram account connected to your page:
   ```
   GET https://graph.facebook.com/v18.0/{page-id}?fields=instagram_business_account&access_token={page-access-token}
   ```
10. Add the credentials to your `.env` file

## Step 6: Set Up Instagram Business Account

If you don't have an Instagram Business Account:

1. Open Instagram mobile app
2. Go to your profile
3. Tap the menu (☰) > **Settings**
4. Tap **Account** > **Switch to Professional Account**
5. Choose **Business** and follow the prompts
6. Connect it to your Facebook Page:
   - Settings > Account > Linked Accounts > Facebook
   - Link your Facebook Page

## Step 7: Configure App Permissions

1. In Facebook Developer console, go to **"App Review"**
2. Request these permissions for your app:
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_show_list`
   - `pages_read_engagement`
3. For development, you can use these permissions without review
4. For production, you'll need to submit your app for review

## Step 8: Test the Integration

1. Make sure your `.env` file has all required values:
   ```env
   INSTAGRAM_APP_ID=your_app_id
   INSTAGRAM_APP_SECRET=your_app_secret
   INSTAGRAM_REDIRECT_URI=http://localhost:3001/api/instagram/callback
   INSTAGRAM_USER_ID=your_instagram_user_id
   INSTAGRAM_ACCESS_TOKEN=your_long_lived_access_token
   ```

2. Restart your backend server:
   ```bash
   cd backend
   npm start
   ```

3. Open the app at `http://localhost:3000`
4. You should see your Instagram username in the header
5. Generate a post and click **"Publish"** to test posting to Instagram

## Important Notes

### Access Token Expiration

- **Short-lived tokens** expire in 1 hour
- **Long-lived tokens** expire in 60 days
- You'll need to refresh your token before it expires
- The app will notify you when the token is about to expire

### Image Requirements

Instagram has specific requirements for images:
- **Format**: JPEG, PNG, BMP, or GIF
- **Aspect Ratio**: Between 4:5 and 1.91:1
- **Minimum Resolution**: 320px
- **Maximum File Size**: 8MB
- **Note**: The image must be hosted at a publicly accessible URL

### Publishing Limitations

- Instagram Graph API can only publish to Instagram Business Accounts
- You cannot publish Stories or Reels via the API (only feed posts)
- There's a rate limit of 25 posts per 24 hours per user
- The image URL must be publicly accessible (not localhost)

### For Production Use

When deploying to production:

1. Update your redirect URI in Facebook Developer Console:
   ```
   https://yourdomain.com/api/instagram/callback
   ```

2. Update your `.env` file:
   ```env
   INSTAGRAM_REDIRECT_URI=https://yourdomain.com/api/instagram/callback
   ```

3. Submit your app for review to get permissions approved for all users

## Troubleshooting

### "No Instagram Business Account found"
- Make sure your Instagram account is a Business Account
- Ensure it's connected to your Facebook Page
- Check that the Facebook Page is linked in Instagram settings

### "Media container is not ready"
- The image might take time to process
- The app waits 5 seconds before publishing
- Try increasing the wait time in `instagramService.js` if needed

### "Image URL must be publicly accessible"
- Localhost URLs won't work with Instagram API
- Upload your image to a public server first
- Or use a service like Cloudinary, AWS S3, or Imgur

### Token errors
- Check that your access token is valid
- Make sure it hasn't expired
- Try generating a new long-lived token

## Support

For more information, see:
- [Instagram Graph API Documentation](https://developers.facebook.com/docs/instagram-api/)
- [Facebook Developer Community](https://developers.facebook.com/community/)

## Security Notes

- **Never commit your `.env` file** to version control
- Keep your App Secret secure
- Rotate your access tokens regularly
- Use environment variables for all sensitive data
