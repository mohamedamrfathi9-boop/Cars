import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [posts, setPosts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);

  const platforms = [
    { id: 'instagram', name: 'Instagram', color: '#E4405F', icon: '📷' },
    { id: 'facebook', name: 'Facebook', color: '#1877F2', icon: '👥' },
    { id: 'twitter', name: 'Twitter', color: '#1DA1F2', icon: '🐦' },
    { id: 'linkedin', name: 'LinkedIn', color: '#0A66C2', icon: '💼' },
    { id: 'tiktok', name: 'TikTok', color: '#000000', icon: '🎵' }
  ];

  useEffect(() => {
    fetchPosts();
    fetchAnalytics();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/posts`);
      setPosts(response.data.posts || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/analytics`);
      setAnalytics(response.data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadImage = async () => {
    if (!selectedImage) {
      alert('Please select an image first');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadedImageUrl(response.data.imageUrl);
      alert('Image uploaded successfully!');
    } catch (error) {
      alert('Error uploading image: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!uploadedImageUrl) {
      alert('Please upload an image first');
      return;
    }

    if (selectedPlatforms.length === 0) {
      alert('Please select at least one platform');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/post`, {
        imageUrl: uploadedImageUrl,
        caption,
        platforms: selectedPlatforms
      });
      alert('Posted successfully to all platforms!');
      setCaption('');
      setSelectedPlatforms([]);
      setSelectedImage(null);
      setImagePreview(null);
      setUploadedImageUrl(null);
      fetchPosts();
      fetchAnalytics();
    } catch (error) {
      alert('Error posting: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const togglePlatform = (platformId) => {
    setSelectedPlatforms(prev =>
      prev.includes(platformId)
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    );
  };

  const platformChartData = useMemo(() => {
    if (!analytics?.platformBreakdown) return [];
    return Object.entries(analytics.platformBreakdown).map(([name, data]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      posts: data.posts,
      likes: data.likes,
      comments: data.comments,
      shares: data.shares,
      reach: data.reach
    }));
  }, [analytics]);

  const engagementData = useMemo(() => {
    if (!analytics) return [];
    return [
      { name: 'Likes', value: analytics.totalLikes, color: '#3b82f6' },
      { name: 'Comments', value: analytics.totalComments, color: '#8b5cf6' },
      { name: 'Shares', value: analytics.totalShares, color: '#10b981' }
    ];
  }, [analytics]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                🚀 Social Media Automation
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Upload, Post & Track Your Social Media Performance
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === 'upload'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                📤 Upload & Post
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === 'analytics'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                📊 Analytics
              </button>
              <button
                onClick={() => setActiveTab('posts')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === 'posts'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                📝 Posts
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload & Post Tab */}
        {activeTab === 'upload' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image Upload Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                📸 Upload Image
              </h2>
              
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                  {imagePreview ? (
                    <div className="space-y-4">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-64 mx-auto rounded-lg shadow-md"
                      />
                      <button
                        onClick={() => {
                          setSelectedImage(null);
                          setImagePreview(null);
                          setUploadedImageUrl(null);
                        }}
                        className="text-red-600 hover:text-red-700 font-medium"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="text-6xl mb-4">🖼️</div>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        Click to select an image or drag and drop
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors"
                      >
                        Select Image
                      </label>
                    </div>
                  )}
                </div>

                {selectedImage && !uploadedImageUrl && (
                  <button
                    onClick={handleUploadImage}
                    disabled={loading}
                    className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Uploading...' : '⬆️ Upload Image'}
                  </button>
                )}

                {uploadedImageUrl && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <p className="text-green-800 dark:text-green-200 font-medium">
                      ✅ Image uploaded successfully!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Post Configuration Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                📱 Configure Post
              </h2>

              <div className="space-y-6">
                {/* Caption */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Caption
                  </label>
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Write your caption here..."
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>

                {/* Platform Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Select Platforms
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {platforms.map(platform => (
                      <button
                        key={platform.id}
                        onClick={() => togglePlatform(platform.id)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedPlatforms.includes(platform.id)
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                        }`}
                      >
                        <div className="text-3xl mb-2">{platform.icon}</div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {platform.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Post Button */}
                <button
                  onClick={handlePost}
                  disabled={loading || !uploadedImageUrl || selectedPlatforms.length === 0}
                  className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {loading ? '🔄 Posting...' : '🚀 Post to Selected Platforms'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Posts</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                      {analytics.totalPosts}
                    </p>
                  </div>
                  <div className="text-4xl">📝</div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Likes</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                      {analytics.totalLikes.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-4xl">❤️</div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Reach</p>
                    <p className="text-3xl font-bold text-purple-600 mt-2">
                      {analytics.totalReach.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-4xl">👥</div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Avg Engagement</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">
                      {analytics.avgEngagementRate}%
                    </p>
                  </div>
                  <div className="text-4xl">📈</div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Platform Performance */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Platform Performance
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={platformChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="likes" fill="#3b82f6" />
                    <Bar dataKey="comments" fill="#8b5cf6" />
                    <Bar dataKey="shares" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Engagement Distribution */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Engagement Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={engagementData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {engagementData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Reach by Platform */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 lg:col-span-2">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Reach by Platform
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={platformChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="reach" stroke="#f59e0b" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Posts Tab */}
        {activeTab === 'posts' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              📝 All Posts ({posts.length})
            </h2>
            
            {posts.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">📭</div>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  No posts yet. Upload and post your first image!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map(post => (
                  <div key={post.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                    <img
                      src={post.imageUrl}
                      alt="Post"
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <p className="text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
                        {post.caption || 'No caption'}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {post.platforms.map(platform => (
                          <span
                            key={platform.platform}
                            className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium"
                          >
                            {platform.platform}
                          </span>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-sm">
                        <div>
                          <p className="text-gray-600 dark:text-gray-400">Likes</p>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {post.platforms.reduce((sum, p) => sum + p.metrics.likes, 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-gray-400">Comments</p>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {post.platforms.reduce((sum, p) => sum + p.metrics.comments, 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-gray-400">Shares</p>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {post.platforms.reduce((sum, p) => sum + p.metrics.shares, 0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
