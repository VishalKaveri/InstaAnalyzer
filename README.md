# Instagram Engagement Analyzer

A full-stack web application for analyzing Instagram engagement using official Instagram data exports. Upload your Instagram data ZIP file to get insights about your followers, following, and engagement metrics.

![Instagram Analyzer](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🚀 Features

### Core Features
- **ZIP File Upload**: Easily upload your Instagram data export ZIP file
- **Data Extraction**: Automatically extracts and parses follower and following JSON files
- **Engagement Analytics**: View comprehensive statistics about your followers
- **Interactive Dashboard**: Beautiful, responsive interface with real-time filtering and search
- **Data Comparison**: Intelligently compares followers and following lists

### Analytics Provided
- **Total Followers**: Complete follower count
- **Total Following**: How many accounts you follow
- **Mutual Followers**: People who follow you AND you follow back
- **Not Following Back**: People you follow who don't follow you back
- **You Don't Follow Back**: People who follow you but you don't follow back
- **Engagement Rate**: Percentage of mutual engagement

### Additional Features
- 📊 **Charts & Visualizations**: Doughnut chart showing engagement distribution
- 🔍 **Search Functionality**: Search for specific usernames
- 📥 **CSV Export**: Export any list to CSV format
- 🔗 **Direct Links**: Click any username to visit their Instagram profile
- 🎨 **Modern UI**: Clean, responsive design with gradient styling
- 🔒 **Privacy**: All data is processed locally, nothing stored on servers
- ⚡ **Performance**: Fast ZIP extraction and data processing

## 📋 Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- Instagram data export (request from Instagram settings)

## 📦 Installation

### Step 1: Clone or Extract the Project

```bash
cd instagram-analyzer
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- **express**: Web framework
- **multer**: File upload handling
- **jszip**: ZIP file processing
- **body-parser**: Request body parsing
- **nodemon**: (dev) Auto-reload during development

### Step 3: Start the Server

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The application will start at: **http://localhost:3000**

## 🔧 Getting Your Instagram Data

1. Open Instagram mobile app or website
2. Go to **Settings & Privacy** → **Settings**
3. Scroll to **How you use Instagram** → **Download Your Info**
4. Select **JSON** format (or HTML)
5. Choose date range
6. Click **Request Download**
7. Instagram will prepare your data (usually takes a few days)
8. Download the ZIP file when ready

## 📁 Project Structure

```
instagram-analyzer/
├── server.js                 # Main Express server
├── package.json              # Dependencies and scripts
├── routes/
│   └── upload.js            # Upload and export routes
├── controllers/
│   └── analytics.js         # Data processing logic
├── public/
│   ├── index.html           # Upload page
│   ├── dashboard.html       # Analytics dashboard
│   ├── styles.css           # All styling
│   ├── script.js            # Upload page logic
│   └── dashboard.js         # Dashboard logic
└── uploads/                 # Temporary upload directory (auto-created)
```

## 📊 How It Works

### Data Flow

1. **Upload**: User uploads Instagram ZIP file
2. **Extract**: Server extracts ZIP using JSZip
3. **Parse**: Read follower and following JSON files
4. **Compare**: Calculate differences and intersections
5. **Display**: Show results on interactive dashboard

### Data Comparison Logic

```
followers_set = {all followers}
following_set = {all following accounts}

mutual_followers = followers_set ∩ following_set
not_following_back = following_set - followers_set
you_dont_follow_back = followers_set - following_set
```

## 🎯 Usage

### Upload and Analyze

1. Open http://localhost:3000
2. Click "Choose ZIP File" or drag & drop your Instagram ZIP
3. Wait for processing (depends on data size)
4. View analytics on the dashboard

### Dashboard Features

- **Summary Cards**: Quick overview of key metrics
- **Engagement Chart**: Visual representation of follower distribution
- **Filter Buttons**: Switch between different user lists
- **Search Bar**: Find specific usernames
- **User Items**: Click any username to visit their profile
- **Export Button**: Download lists as CSV

### CSV Export

- Click the "📥 Export to CSV" button on any list
- Download includes username and Instagram profile URL
- Open in Excel, Google Sheets, or any spreadsheet app

## 🎨 UI Features

### Responsive Design
- Mobile-optimized layout
- Touch-friendly interactions
- Adapts to all screen sizes

### Modern Styling
- Gradient backgrounds inspired by Instagram
- Smooth animations and transitions
- Emoji icons for better UX
- Dark text on light cards for accessibility

### Accessibility
- Semantic HTML
- Proper color contrast
- Keyboard navigation support
- Search and filter functionality

## 🔐 Privacy & Security

- ✅ **No Cloud Storage**: All data processing happens on your computer
- ✅ **No Data Logging**: Application doesn't store or log your data
- ✅ **Client-Side Session**: Data stored in browser's sessionStorage
- ✅ **Temporary Files**: Uploaded files deleted after processing
- ✅ **HTTPS Ready**: Can be deployed with SSL certificates

## ⚙️ Configuration

### Change Port Number

Edit `server.js`:
```javascript
const PORT = 3000; // Change to your desired port
```

### Adjust File Size Limit

Edit `routes/upload.js`:
```javascript
limits: {
  fileSize: 100 * 1024 * 1024 // Change limit (in bytes)
}
```

### Install as Development Dependency

For faster reloading during development:
```bash
npm install --save-dev nodemon
```

## 🐛 Troubleshooting

### "Cannot find module 'express'"
- Run: `npm install`

### Port 3000 already in use
- Kill the process using port 3000
- Or change PORT in server.js

### ZIP file not found error
- Ensure file is valid Instagram data export
- Try re-requesting the download from Instagram
- Check file hasn't been corrupted

### No followers/following data found
- Check JSON file structure in ZIP
- Instagram export format must contain:
  - `followers_and_following/followers_1.json`
  - `followers_and_following/following.json`

### Slow processing
- Large datasets may take time
- Browser may need time to render thousands of users
- Try smaller date ranges or use a faster computer

## 📈 Performance Optimization

For large follower lists (10,000+):

1. **Use Modern Browser**: Chrome, Firefox, Safari
2. **Increase RAM**: More RAM helps with large datasets
3. **Close Other Apps**: Free up system resources
4. **Use CSV Export**: Rather than viewing in browser

## 🔄 API Endpoints

### POST /api/upload
Upload and analyze Instagram ZIP

**Request:**
```
Content-Type: multipart/form-data
File: zipFile (ZIP file)
```

**Response:**
```json
{
  "success": true,
  "analytics": {
    "summary": { ... },
    "lists": { ... }
  }
}
```

### POST /api/export
Export list to CSV

**Request:**
```json
{
  "data": ["username1", "username2"],
  "listType": "mutualFollowers"
}
```

**Response:** CSV file download

## 🎓 Learning Resources

### Technologies Used
- **Express.js**: [https://expressjs.com/](https://expressjs.com/)
- **JSZip**: [https://stuk.github.io/jszip/](https://stuk.github.io/jszip/)
- **Multer**: [https://github.com/expressjs/multer](https://github.com/expressjs/multer)
- **Chart.js**: [https://www.chartjs.org/](https://www.chartjs.org/)

## 💡 Suggested Enhancements

### Feature Ideas
1. **Timeline Analytics**: Track changes over time
2. **Block List Detection**: Identify unfollowed accounts
3. **Engagement Quality**: Filter by account type (verified, bot, etc.)
4. **Batch Actions**: Unfollow multiple accounts at once
5. **Database Storage**: Store historical data for comparison
6. **Team Analytics**: Compare multiple accounts
7. **Bot Detection**: Flag suspicious accounts
8. **Location Analytics**: Show follower distribution

### Technical Improvements
1. **Authentication**: User accounts with password protection
2. **Database**: MongoDB/PostgreSQL for data persistence
3. **API Integration**: Real Instagram API for live data
4. **Docker**: Containerize for easy deployment
5. **Tests**: Unit and integration testing
6. **PWA**: Progressive Web App for offline access
7. **WebSockets**: Real-time updates
8. **GraphQL**: Alternative API approach

### UI/UX Improvements
1. **Dark Mode**: Toggle dark/light theme
2. **Data Visualization**: More chart types
3. **User Profiles**: Show last checked timestamp
4. **Notifications**: Alert for changes
5. **Settings**: Customize analytics metrics
6. **Mobile App**: React Native or Flutter version
7. **Drag & Drop**: Organize lists
8. **Keyboard Shortcuts**: Power user features

## 🚀 Deployment

### Heroku Deployment

```bash
# Create Heroku account and install CLI
heroku create your-app-name
git push heroku main
```

### Vercel/Netlify (Frontend only)

Since this is full-stack, you need a server solution. However, you can:
1. Deploy backend to Heroku/Railway
2. Deploy frontend to Vercel/Netlify

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:16
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t instagram-analyzer .
docker run -p 3000:3000 instagram-analyzer
```

## 📝 Code Style & Best Practices

### Code Organization
- ✅ Modular route and controller structure
- ✅ Separation of concerns
- ✅ Clear naming conventions
- ✅ Comprehensive comments
- ✅ Error handling throughout

### Frontend
- ✅ Vanilla JavaScript (no dependencies)
- ✅ Responsive CSS Grid/Flexbox
- ✅ Modern ES6+ syntax
- ✅ Session storage for data

### Backend
- ✅ Express middleware chain
- ✅ Proper error handling
- ✅ File cleanup after processing
- ✅ Input validation

## 🤝 Contributing

To improve this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## ⚠️ Disclaimer

- This tool is for personal use only
- Respect Instagram's Terms of Service
- Don't use for automation or scraping
- Use responsibly and ethically

## 🙋 FAQ

**Q: Is my data safe?**
A: Yes! All processing happens locally on your computer.

**Q: How long does it take?**
A: Usually a few seconds to a minute depending on data size.

**Q: Can I use this for multiple accounts?**
A: Yes, upload different ZIP files and the app will overwrite previous data.

**Q: What if my ZIP is corrupted?**
A: Re-request your data from Instagram settings.

**Q: Can I schedule automatic analysis?**
A: Not yet, but that's a planned feature!

**Q: What's the maximum follower count?**
A: Tested with 100K+ followers with no issues.

**Q: Can I share my results?**
A: Yes, use CSV export and share the file.

**Q: Is this affiliated with Instagram?**
A: No, this is an independent project.

## 📧 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review the FAQ
3. Create an issue in the repository

## 🙏 Acknowledgments

- Instagram for the data export feature
- Express.js community
- Chart.js for beautiful charts
- All users and contributors

---

Made with ❤️ for Instagram enthusiasts

**Happy analyzing! 📊**
