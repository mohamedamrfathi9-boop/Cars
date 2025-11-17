const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Create necessary directories
const dirs = ['uploads', 'data'];
dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Database helpers
const DB_FILE = path.join(__dirname, 'data', 'posts.json');

const readDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ posts: [] }));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Simulate social media posting (replace with actual API calls)
const postToSocialMedia = async (platform, imageUrl, caption) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Generate mock metrics
  const baseMetrics = {
    likes: Math.floor(Math.random() * 1000) + 100,
    comments: Math.floor(Math.random() * 100) + 10,
    shares: Math.floor(Math.random() * 50) + 5,
    reach: Math.floor(Math.random() * 5000) + 500,
    impressions: Math.floor(Math.random() * 10000) + 1000,
    clicks: Math.floor(Math.random() * 200) + 20,
  };
  
  // Platform-specific adjustments
  const platformMultipliers = {
    instagram: { likes: 1.5, comments: 1.2, shares: 0.5 },
    facebook: { likes: 1.0, comments: 1.0, shares: 1.5 },
    twitter: { likes: 0.8, comments: 0.7, shares: 2.0 },
    linkedin: { likes: 0.6, comments: 0.5, shares: 0.8 },
    tiktok: { likes: 2.0, comments: 1.5, shares: 1.8 }
  };
  
  const multiplier = platformMultipliers[platform] || { likes: 1, comments: 1, shares: 1 };
  
  return {
    platform,
    status: 'success',
    postId: `${platform}_${uuidv4()}`,
    metrics: {
      likes: Math.floor(baseMetrics.likes * multiplier.likes),
      comments: Math.floor(baseMetrics.comments * multiplier.comments),
      shares: Math.floor(baseMetrics.shares * multiplier.shares),
      reach: baseMetrics.reach,
      impressions: baseMetrics.impressions,
      clicks: baseMetrics.clicks,
      engagementRate: ((baseMetrics.likes + baseMetrics.comments + baseMetrics.shares) / baseMetrics.impressions * 100).toFixed(2)
    },
    postedAt: new Date().toISOString()
  };
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Social Media Automation API is running' });
});

// Upload image
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    
    const imageUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
    
    res.json({
      success: true,
      message: 'Image uploaded successfully',
      imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Post to social media
app.post('/api/post', async (req, res) => {
  try {
    const { imageUrl, caption, platforms } = req.body;
    
    if (!imageUrl || !platforms || platforms.length === 0) {
      return res.status(400).json({ error: 'Image URL and platforms are required' });
    }
    
    // Post to each platform
    const results = await Promise.all(
      platforms.map(platform => postToSocialMedia(platform, imageUrl, caption))
    );
    
    // Save to database
    const db = readDB();
    const post = {
      id: uuidv4(),
      imageUrl,
      caption,
      platforms: results,
      createdAt: new Date().toISOString()
    };
    
    db.posts.push(post);
    writeDB(db);
    
    res.json({
      success: true,
      message: 'Posted to social media successfully',
      post
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all posts
app.get('/api/posts', (req, res) => {
  try {
    const db = readDB();
    res.json({ success: true, posts: db.posts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get post by ID
app.get('/api/posts/:id', (req, res) => {
  try {
    const db = readDB();
    const post = db.posts.find(p => p.id === req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    res.json({ success: true, post });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get analytics summary
app.get('/api/analytics', (req, res) => {
  try {
    const db = readDB();
    
    if (db.posts.length === 0) {
      return res.json({
        success: true,
        analytics: {
          totalPosts: 0,
          totalLikes: 0,
          totalComments: 0,
          totalShares: 0,
          totalReach: 0,
          avgEngagementRate: 0,
          platformBreakdown: {}
        }
      });
    }
    
    let totalLikes = 0;
    let totalComments = 0;
    let totalShares = 0;
    let totalReach = 0;
    let totalEngagement = 0;
    const platformBreakdown = {};
    
    db.posts.forEach(post => {
      post.platforms.forEach(platform => {
        const metrics = platform.metrics;
        totalLikes += metrics.likes;
        totalComments += metrics.comments;
        totalShares += metrics.shares;
        totalReach += metrics.reach;
        totalEngagement += parseFloat(metrics.engagementRate);
        
        if (!platformBreakdown[platform.platform]) {
          platformBreakdown[platform.platform] = {
            posts: 0,
            likes: 0,
            comments: 0,
            shares: 0,
            reach: 0
          };
        }
        
        platformBreakdown[platform.platform].posts += 1;
        platformBreakdown[platform.platform].likes += metrics.likes;
        platformBreakdown[platform.platform].comments += metrics.comments;
        platformBreakdown[platform.platform].shares += metrics.shares;
        platformBreakdown[platform.platform].reach += metrics.reach;
      });
    });
    
    const totalPlatformPosts = db.posts.reduce((sum, post) => sum + post.platforms.length, 0);
    
    res.json({
      success: true,
      analytics: {
        totalPosts: db.posts.length,
        totalLikes,
        totalComments,
        totalShares,
        totalReach,
        avgEngagementRate: (totalEngagement / totalPlatformPosts).toFixed(2),
        platformBreakdown
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete post
app.delete('/api/posts/:id', (req, res) => {
  try {
    const db = readDB();
    const index = db.posts.findIndex(p => p.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    db.posts.splice(index, 1);
    writeDB(db);
    
    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Social Media Automation API running on http://localhost:${PORT}`);
  console.log(`📊 Upload endpoint: http://localhost:${PORT}/api/upload`);
  console.log(`📱 Post endpoint: http://localhost:${PORT}/api/post`);
  console.log(`📈 Analytics endpoint: http://localhost:${PORT}/api/analytics`);
});
