const axios = require('axios');

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

/**
 * Instagram Graph API Service
 * Handles all Instagram API operations including OAuth and posting
 */
class InstagramService {
  constructor() {
    this.appId = process.env.INSTAGRAM_APP_ID;
    this.appSecret = process.env.INSTAGRAM_APP_SECRET;
    this.redirectUri = process.env.INSTAGRAM_REDIRECT_URI;
    this.accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
    this.userId = process.env.INSTAGRAM_USER_ID;
  }

  /**
   * Generate OAuth authorization URL
   */
  getAuthorizationUrl() {
    const scopes = [
      'instagram_basic',
      'instagram_content_publish',
      'pages_show_list',
      'pages_read_engagement'
    ].join(',');

    return `https://www.facebook.com/v18.0/dialog/oauth?client_id=${this.appId}&redirect_uri=${encodeURIComponent(this.redirectUri)}&scope=${scopes}&response_type=code`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code) {
    try {
      const response = await axios.get(`${GRAPH_API_URL}/oauth/access_token`, {
        params: {
          client_id: this.appId,
          client_secret: this.appSecret,
          redirect_uri: this.redirectUri,
          code: code
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error exchanging code for token:', error.response?.data || error.message);
      throw new Error('Failed to exchange authorization code for access token');
    }
  }

  /**
   * Exchange short-lived token for long-lived token
   */
  async getLongLivedToken(shortLivedToken) {
    try {
      const response = await axios.get(`${GRAPH_API_URL}/oauth/access_token`, {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: this.appId,
          client_secret: this.appSecret,
          fb_exchange_token: shortLivedToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting long-lived token:', error.response?.data || error.message);
      throw new Error('Failed to get long-lived access token');
    }
  }

  /**
   * Get Instagram Business Account ID from Facebook Page
   */
  async getInstagramAccountId(accessToken) {
    try {
      // First, get the Facebook Pages
      const pagesResponse = await axios.get(`${GRAPH_API_URL}/me/accounts`, {
        params: {
          access_token: accessToken
        }
      });

      if (!pagesResponse.data.data || pagesResponse.data.data.length === 0) {
        throw new Error('No Facebook Pages found. Make sure you have a Facebook Page connected to an Instagram Business Account.');
      }

      // Get the first page's Instagram Business Account
      const pageId = pagesResponse.data.data[0].id;
      const pageAccessToken = pagesResponse.data.data[0].access_token;

      const igResponse = await axios.get(`${GRAPH_API_URL}/${pageId}`, {
        params: {
          fields: 'instagram_business_account',
          access_token: pageAccessToken
        }
      });

      if (!igResponse.data.instagram_business_account) {
        throw new Error('No Instagram Business Account found for this Facebook Page.');
      }

      return {
        instagramAccountId: igResponse.data.instagram_business_account.id,
        pageAccessToken: pageAccessToken
      };
    } catch (error) {
      console.error('Error getting Instagram account ID:', error.response?.data || error.message);
      throw new Error('Failed to get Instagram Business Account ID');
    }
  }

  /**
   * Upload image to Instagram (creates a container)
   */
  async createMediaContainer(imageUrl, caption) {
    try {
      const response = await axios.post(`${GRAPH_API_URL}/${this.userId}/media`, {
        image_url: imageUrl,
        caption: caption,
        access_token: this.accessToken
      });

      return response.data.id; // Returns the container ID
    } catch (error) {
      console.error('Error creating media container:', error.response?.data || error.message);
      throw new Error('Failed to create media container: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Publish the media container
   */
  async publishMedia(containerId) {
    try {
      // First, check if the container is ready
      const statusResponse = await axios.get(`${GRAPH_API_URL}/${containerId}`, {
        params: {
          fields: 'status_code',
          access_token: this.accessToken
        }
      });

      if (statusResponse.data.status_code !== 'FINISHED') {
        throw new Error('Media container is not ready for publishing. Please try again in a few moments.');
      }

      // Publish the container
      const response = await axios.post(`${GRAPH_API_URL}/${this.userId}/media_publish`, {
        creation_id: containerId,
        access_token: this.accessToken
      });

      return response.data.id; // Returns the published media ID
    } catch (error) {
      console.error('Error publishing media:', error.response?.data || error.message);
      throw new Error('Failed to publish media: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Complete flow: Upload and publish an image to Instagram
   */
  async postToInstagram(imageUrl, caption) {
    try {
      // Validate configuration
      if (!this.accessToken || !this.userId) {
        throw new Error('Instagram access token and user ID are required. Please configure them in .env file.');
      }

      console.log('Creating media container...');
      const containerId = await this.createMediaContainer(imageUrl, caption);

      console.log('Media container created:', containerId);
      console.log('Waiting 5 seconds for Instagram to process the image...');

      // Wait for Instagram to process the image
      await new Promise(resolve => setTimeout(resolve, 5000));

      console.log('Publishing media...');
      const mediaId = await this.publishMedia(containerId);

      console.log('Successfully published to Instagram:', mediaId);

      return {
        success: true,
        containerId: containerId,
        mediaId: mediaId,
        message: 'Successfully posted to Instagram!'
      };
    } catch (error) {
      console.error('Error posting to Instagram:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Verify access token is valid
   */
  async verifyToken() {
    try {
      const response = await axios.get(`${GRAPH_API_URL}/me`, {
        params: {
          access_token: this.accessToken
        }
      });

      return {
        valid: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error verifying token:', error.response?.data || error.message);
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Get Instagram account info
   */
  async getAccountInfo() {
    try {
      if (!this.accessToken || !this.userId) {
        return {
          connected: false,
          message: 'Instagram not configured. Please add credentials to .env file.'
        };
      }

      const response = await axios.get(`${GRAPH_API_URL}/${this.userId}`, {
        params: {
          fields: 'id,username,account_type,media_count',
          access_token: this.accessToken
        }
      });

      return {
        connected: true,
        ...response.data
      };
    } catch (error) {
      console.error('Error getting account info:', error.response?.data || error.message);
      return {
        connected: false,
        error: error.message
      };
    }
  }
}

module.exports = InstagramService;
