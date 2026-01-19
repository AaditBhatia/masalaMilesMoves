import React, { useState, useEffect } from 'react';
import { Upload, Sparkles, Copy, Check, Save, User, Image as ImageIcon, Settings, X, Instagram, ExternalLink } from 'lucide-react';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [currentView, setCurrentView] = useState('upload'); // 'upload' or 'profile'
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [description, setDescription] = useState('');
  const [persona, setPersona] = useState('');
  const [savedPersona, setSavedPersona] = useState('');
  const [provider, setProvider] = useState('anthropic');
  const [generatedPost, setGeneratedPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [instagramAccount, setInstagramAccount] = useState(null);
  const [publishing, setPublishing] = useState(false);

  // Load persona and Instagram account on mount
  useEffect(() => {
    loadPersona();
    loadInstagramAccount();
  }, []);

  const loadPersona = async () => {
    try {
      const response = await fetch(`${API_BASE}/persona`);
      const data = await response.json();
      setPersona(data.persona || '');
      setSavedPersona(data.persona || '');
    } catch (error) {
      console.error('Error loading persona:', error);
    }
  };

  const savePersona = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE}/persona`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona })
      });
      if (response.ok) {
        setSavedPersona(persona);
        alert('Profile saved successfully!');
      }
    } catch (error) {
      console.error('Error saving persona:', error);
      alert('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const loadInstagramAccount = async () => {
    try {
      const response = await fetch(`${API_BASE}/instagram/account`);
      const data = await response.json();
      if (data.connected) {
        setInstagramAccount(data);
      }
    } catch (error) {
      console.error('Error loading Instagram account:', error);
    }
  };

  const connectInstagram = async () => {
    try {
      const response = await fetch(`${API_BASE}/instagram/auth-url`);
      const data = await response.json();
      window.open(data.authUrl, '_blank');
      alert('After connecting Instagram, please update your .env file with the credentials and restart the server.');
    } catch (error) {
      console.error('Error connecting to Instagram:', error);
      alert('Failed to get Instagram connection URL');
    }
  };

  const publishToInstagram = async () => {
    if (!generatedPost || !imagePreview) {
      alert('Please generate a post first');
      return;
    }

    if (!instagramAccount || !instagramAccount.connected) {
      alert('Please connect your Instagram account first');
      return;
    }

    const confirmed = confirm('Are you sure you want to publish this post to Instagram?');
    if (!confirmed) return;

    setPublishing(true);

    try {
      // Combine caption, hashtags, and CTA
      const fullCaption = `${generatedPost.caption}\n\n${generatedPost.hashtags.join(' ')}\n\n${generatedPost.cta}`;

      const response = await fetch(`${API_BASE}/instagram/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: imagePreview,
          caption: fullCaption
        })
      });

      const result = await response.json();

      if (result.success) {
        alert('Successfully published to Instagram!');
      } else {
        alert('Failed to publish: ' + result.error);
      }
    } catch (error) {
      console.error('Error publishing to Instagram:', error);
      alert('Error publishing to Instagram. Please try again.');
    } finally {
      setPublishing(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setGeneratedPost(null); // Reset previous post when new image is uploaded
    }
  };

  const clearImage = () => {
    setImage(null);
    setImagePreview(null);
    setDescription('');
    setGeneratedPost(null);
  };

  const generatePost = async () => {
    if (!image || !savedPersona) {
      alert('Please upload an image and save your profile first');
      return;
    }

    if (!description.trim()) {
      alert('Please add a description for your photo');
      return;
    }

    setLoading(true);
    setGeneratedPost(null);

    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('persona', savedPersona);
      formData.append('description', description);
      formData.append('provider', provider);

      const response = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate post');
      }

      const data = await response.json();
      setGeneratedPost(data);
    } catch (error) {
      console.error('Error generating post:', error);
      alert(error.message || 'Error generating post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedPost) return;
    
    const fullPost = `${generatedPost.caption}

${generatedPost.hashtags.join(' ')}

${generatedPost.cta}`;
    
    navigator.clipboard.writeText(fullPost);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-lg">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">InstaPost AI</h1>
            </div>
            
            <div className="flex items-center gap-3">
              {instagramAccount && instagramAccount.connected ? (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg">
                  <Instagram className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">@{instagramAccount.username}</span>
                </div>
              ) : (
                <button
                  onClick={connectInstagram}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all text-sm font-medium"
                >
                  <Instagram className="h-4 w-4" />
                  Connect Instagram
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Settings className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Settings</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  AI Provider
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="anthropic">Anthropic (Claude)</option>
                  <option value="openai">OpenAI (GPT-4)</option>
                </select>
              </div>
            </div>
            
            <button
              onClick={() => setShowSettings(false)}
              className="mt-6 w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentView('upload')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                currentView === 'upload'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Create Post
              </div>
            </button>
            <button
              onClick={() => setCurrentView('profile')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                currentView === 'profile'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile
                {persona !== savedPersona && (
                  <span className="bg-orange-100 text-orange-600 text-xs px-2 py-0.5 rounded-full">
                    Unsaved
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {currentView === 'profile' ? (
          /* Profile View */
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <User className="h-6 w-6 text-purple-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Your Profile</h2>
                </div>
                <p className="text-gray-600">
                  Define your content persona. This will be used to generate posts that match your unique voice and style.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content Persona
                  </label>
                  <textarea
                    value={persona}
                    onChange={(e) => setPersona(e.target.value)}
                    placeholder="Example: Software engineer and chess master sharing technical insights and chess strategies. Educational and inspiring tone. Audience: developers and chess enthusiasts."
                    className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Describe your content style, audience, themes, and tone. Be specific!
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={savePersona}
                    disabled={saving || !persona.trim()}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl"
                  >
                    <Save className="h-5 w-5" />
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>

                {savedPersona && persona === savedPersona && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-green-700 text-sm flex items-center gap-2">
                      <Check className="h-4 w-4" />
                      Profile saved! You can now create posts with your persona.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Upload View */
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column - Input */}
            <div className="space-y-6">
              {/* Image Upload */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Upload Photo
                </label>
                
                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors cursor-pointer bg-gray-50">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                      <p className="text-gray-600 font-medium mb-1">Click to upload an image</p>
                      <p className="text-sm text-gray-400">PNG, JPG, GIF up to 10MB</p>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full rounded-lg shadow-md"
                    />
                    <button
                      onClick={clearImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Description Input */}
              {imagePreview && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Photo Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What's happening in this photo? Add context, location, mood, or any details you want to highlight..."
                    className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    This helps the AI create a more personalized and relevant caption.
                  </p>
                </div>
              )}

              {/* Generate Button */}
              {imagePreview && (
                <button
                  onClick={generatePost}
                  disabled={loading || !savedPersona || !description.trim()}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-xl font-medium hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Generate Post
                    </>
                  )}
                </button>
              )}

              {!savedPersona && imagePreview && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-orange-700 text-sm">
                    ⚠️ Please save your profile first before generating posts.
                  </p>
                </div>
              )}
            </div>

            {/* Right Column - Output */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Generated Post</h2>
                {generatedPost && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600 font-medium">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span className="text-sm font-medium">Copy All</span>
                        </>
                      )}
                    </button>
                    {instagramAccount && instagramAccount.connected && (
                      <button
                        onClick={publishToInstagram}
                        disabled={publishing}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        {publishing ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span className="text-sm font-medium">Publishing...</span>
                          </>
                        ) : (
                          <>
                            <Instagram className="h-4 w-4" />
                            <span className="text-sm font-medium">Publish</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {generatedPost ? (
                <div className="space-y-6">
                  {/* Caption */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Caption
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{generatedPost.caption}</p>
                    </div>
                  </div>

                  {/* Hashtags */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hashtags
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex flex-wrap gap-2">
                        {generatedPost.hashtags.map((tag, index) => (
                          <span
                            key={index}
                            className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-3 py-1.5 rounded-full text-sm font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Call to Action
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-gray-800">{generatedPost.cta}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-96 text-gray-400">
                  <div className="text-center">
                    <Sparkles className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">Ready to create</p>
                    <p className="text-sm">Upload a photo and add a description to get started</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
