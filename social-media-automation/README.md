# 🚀 Social Media Automation Platform

A comprehensive full-stack application for automating social media posts across multiple platforms with real-time insights and analytics.

## ✨ Features

### 📤 Upload & Post
- **Image Upload**: Upload images with preview
- **Multi-Platform Support**: Post to Instagram, Facebook, Twitter, LinkedIn, and TikTok
- **Custom Captions**: Write platform-specific captions
- **Batch Posting**: Post to multiple platforms simultaneously

### 📊 Analytics Dashboard
- **Real-time Metrics**: Track likes, comments, shares, reach, and impressions
- **Engagement Rate**: Calculate and display engagement rates
- **Visual Charts**: Interactive charts using Recharts
  - Platform performance comparison
  - Engagement distribution (pie chart)
  - Reach trends (line chart)

### 📝 Post Management
- **Post History**: View all your posts with thumbnails
- **Platform Tags**: See which platforms each post was shared to
- **Aggregated Metrics**: Total engagement across all platforms

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express.js**: RESTful API server
- **Multer**: File upload handling
- **Axios**: HTTP client for API calls
- **UUID**: Unique ID generation
- **CORS**: Cross-origin resource sharing

### Frontend
- **React**: UI framework
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization
- **Axios**: API communication

## 📁 Project Structure

```
social-media-automation/
├── backend/
│   ├── server.js          # Express API server
│   ├── package.json       # Backend dependencies
│   ├── .env.example       # Environment variables template
│   ├── uploads/           # Uploaded images storage
│   └── data/
│       └── posts.json     # Posts database
└── frontend/
    ├── src/
    │   ├── App.js         # Main React component
    │   ├── index.js       # React entry point
    │   └── index.css      # Tailwind CSS imports
    ├── package.json       # Frontend dependencies
    ├── tailwind.config.js # Tailwind configuration
    └── postcss.config.js  # PostCSS configuration
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Start the Backend Server**
   ```bash
   cd backend
   npm install
   npm start
   ```
   Backend will run on `http://localhost:5000`

2. **Start the Frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   Frontend will run on `http://localhost:3000`

3. **Open in Browser**
   Navigate to `http://localhost:3000`

## 🔌 API Endpoints

### Health Check
```
GET /api/health
```

### Upload Image
```
POST /api/upload
Content-Type: multipart/form-data
Body: { image: File }
```

### Post to Social Media
```
POST /api/post
Content-Type: application/json
Body: {
  imageUrl: string,
  caption: string,
  platforms: string[]
}
```

### Get All Posts
```
GET /api/posts
```

### Get Post by ID
```
GET /api/posts/:id
```

### Get Analytics
```
GET /api/analytics
```

### Delete Post
```
DELETE /api/posts/:id
```

## 📊 Metrics Tracked

- **Likes**: Total likes across all platforms
- **Comments**: Total comments received
- **Shares**: Number of times content was shared
- **Reach**: Unique users who saw the content
- **Impressions**: Total views of the content
- **Clicks**: Click-through rate
- **Engagement Rate**: (Likes + Comments + Shares) / Impressions × 100

## 🔐 Social Media API Integration

To connect real social media APIs, update the `.env` file with your credentials:

### Instagram
```env
INSTAGRAM_ACCESS_TOKEN=your_token
INSTAGRAM_BUSINESS_ACCOUNT_ID=your_account_id
```

### Facebook
```env
FACEBOOK_ACCESS_TOKEN=your_token
FACEBOOK_PAGE_ID=your_page_id
```

### Twitter
```env
TWITTER_API_KEY=your_api_key
TWITTER_API_SECRET=your_api_secret
TWITTER_ACCESS_TOKEN=your_access_token
TWITTER_ACCESS_SECRET=your_access_secret
```

### LinkedIn
```env
LINKEDIN_ACCESS_TOKEN=your_token
LINKEDIN_ORGANIZATION_ID=your_org_id
```

### TikTok
```env
TIKTOK_ACCESS_TOKEN=your_token
```

## 🎨 Customization

### Adding New Platforms
1. Add platform to `platforms` array in `App.js`
2. Update `postToSocialMedia()` function in `server.js`
3. Add platform-specific API integration

### Styling
- Modify `tailwind.config.js` for custom colors/themes
- Update component classes in `App.js`

## 📈 Future Enhancements

- [ ] Scheduled posting (cron jobs)
- [ ] AI-powered caption generation
- [ ] Image editing tools
- [ ] Video support
- [ ] Advanced analytics (best posting times, hashtag analysis)
- [ ] Multi-user support with authentication
- [ ] Export analytics reports (PDF/CSV)
- [ ] A/B testing for captions
- [ ] Competitor analysis

## 🐛 Troubleshooting

### CORS Issues
Ensure backend CORS is configured to allow frontend origin:
```javascript
app.use(cors({ origin: 'http://localhost:3000' }));
```

### Upload Errors
- Check file size limit (default: 10MB)
- Verify `uploads/` directory exists
- Ensure proper file permissions

### API Connection Failed
- Verify backend is running on port 5000
- Check `API_BASE_URL` in `App.js`
- Inspect browser console for errors

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

**Built with ❤️ for social media automation**
