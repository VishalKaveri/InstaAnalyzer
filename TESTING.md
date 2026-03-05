# Testing & Verification Guide

This guide helps you verify that your Instagram Analyzer is working correctly.

## ✅ Pre-Launch Checklist

### 1. Installation Verification

Run these commands in your project folder:

```bash
# Check Node.js version (should be 14+)
node --version

# Check npm version
npm --version

# Verify dependencies installed
npm list --depth=0
```

Expected output should show:
- ✅ express
- ✅ multer
- ✅ jszip
- ✅ body-parser

### 2. File Structure Verification

Check that all files exist:

```
✅ server.js
✅ package.json
✅ routes/upload.js
✅ controllers/analytics.js
✅ public/index.html
✅ public/dashboard.html
✅ public/styles.css
✅ public/script.js
✅ public/dashboard.js
```

### 3. Server Startup Test

```bash
npm start
```

Look for: `🚀 Instagram Analyzer running at http://localhost:3000`

---

## 🧪 Functional Testing

### Test 1: Upload Page Loads

1. Open http://localhost:3000
2. Verify you see:
   - ✅ Title "Instagram Engagement Analyzer"
   - ✅ Upload button
   - ✅ Instructions for getting Instagram data
3. Check browser console (F12) - no errors

### Test 2: File Upload with Sample Data

#### Create Test ZIP File

Unfortunately, testing without real Instagram data is limited. However:

1. Create a `test-data.json` file:
```json
[
  {"value": "testuser1"},
  {"value": "testuser2"},
  {"value": "testuser3"}
]
```

2. Create ZIP structure:
```
data-export/
└── followers_and_following/
    ├── followers_1.json (with test data)
    └── following.json (with test data)
```

3. Zip it as `test-data.zip`

#### Upload Test

1. Click "Choose ZIP File"
2. Select `test-data.zip`
3. Verify:
   - ✅ File name appears
   - ✅ Loading spinner shows
   - ✅ Redirects to dashboard after processing

### Test 3: Dashboard Loads Correctly

On dashboard page, verify:

- ✅ All summary cards display
- ✅ Numbers are correct
- ✅ Chart renders without errors
- ✅ Filter buttons work
- ✅ Search bar functions
- ✅ User lists populate

### Test 4: Filter Functionality

1. Click "Mutual Followers" filter
2. Verify only mutual followers list shows
3. Repeat for other filters

### Test 5: Search Functionality

1. Type username in search
2. Verify list updates with matches
3. Clear search - verify full list returns

### Test 6: CSV Export

1. Click "Export to CSV" button
2. Verify file downloads
3. Open CSV in text editor - verify format:
   ```
   Username,Profile URL
   testuser1,https://instagram.com/testuser1
   ```

### Test 7: Instagram Profile Links

1. Click on any username
2. Should open Instagram profile in new tab
3. URL format: `https://instagram.com/username`

### Test 8: Back Button

1. Click "← New Analysis"
2. Should return to upload page
3. Dashboard should clear

---

## 🔍 Browser Console Checks

Open Developer Tools (F12) and check:

### Console Tab
- ✅ No JavaScript errors (red messages)
- ✅ No undefined variable warnings
- ✅ Successful file upload messages

### Network Tab
- ✅ POST /api/upload returns 200 status
- ✅ POST /api/export returns 200 status
- ✅ All assets load (JS, CSS, etc.)

### Application Tab
- ✅ sessionStorage contains `analyticsData`
- ✅ Data structure is valid JSON

---

## 📊 Performance Testing

### 1. Load Time Test

```bash
# Measure server response time
curl -w "Response time: %{time_total}s\n" http://localhost:3000
```

Expected: < 200ms

### 2. Upload Speed Test

Time from upload click to dashboard load:
- Small ZIP (< 1MB): < 5 seconds
- Medium ZIP (1-10MB): < 30 seconds
- Large ZIP (> 10MB): < 60 seconds

### 3. Memory Test

Monitor RAM while uploading large files:
- Should not exceed 500MB
- Memory should release after processing

---

## 🐛 Common Test Issues & Solutions

### Issue: "Cannot find module"
**Solution**: 
```bash
npm install
rm -rf node_modules (or del node_modules on Windows)
npm install
```

### Issue: Port 3000 already in use
**Solution**:
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process
taskkill /PID <PID> /F

# Or change port in server.js
```

### Issue: ZIP extraction fails
**Solution**:
- Verify ZIP file is valid: `unzip -t file.zip`
- Check file contains `followers_and_following/`
- Verify JSON files are valid

### Issue: Dashboard shows no data
**Solution**:
- Check browser console for errors
- Verify sessionStorage has data: Open F12 → Application → sessionStorage
- Check network tab for failed requests

### Issue: Charts don't render
**Solution**:
- Verify Chart.js CDN is accessible: https://cdn.jsdelivr.net/npm/chart.js
- Check console for Chart.js errors
- Verify canvas element exists in HTML

---

## ✨ Demonstration Workflow

### For Demo/Presentation

1. **Prepare** test ZIP with sample data
2. **Show** upload page - explain feature
3. **Upload** test ZIP - show processing
4. **Display** dashboard - explain metrics
5. **Demonstrate** filters working
6. **Show** CSV export

### Expected Results

- Upload completes in < 30 seconds
- Dashboard shows accurate numbers
- All filters work instantly
- Download produces valid CSV

---

## 📈 Load Testing

For larger datasets, test with:

### 100 followers
- Processing time: < 2 seconds
- Dashboard load: < 3 seconds
- Memory usage: ~ 50MB

### 1,000 followers
- Processing time: < 5 seconds
- Dashboard load: < 5 seconds
- Memory usage: ~ 100MB

### 10,000 followers
- Processing time: < 15 seconds
- Dashboard load: ~ 10 seconds
- Memory usage: ~ 200MB

---

## 🔐 Security Testing

### 1. File Upload Validation

Try uploading:
- ✅ Valid ZIP → accepted
- ❌ Non-ZIP file → rejected
- ❌ Oversized file (> 100MB) → rejected

### 2. Input Validation

Search for special characters:
- Test: `<script>alert('xss')</script>`
- Verify: No alerts or errors

### 3. Data Privacy

- ✅ Uploaded file deleted after processing
- ✅ Data only in sessionStorage (not localStorage)
- ✅ No network requests to external servers

---

## 📋 Checklist Before Deployment

- [ ] All dependencies installed (`npm install`)
- [ ] Server starts without errors (`npm start`)
- [ ] All HTML/CSS/JS files present
- [ ] Upload page loads at http://localhost:3000
- [ ] File upload works
- [ ] Dashboard displays correctly
- [ ] All filters function
- [ ] Search works
- [ ] CSV export works
- [ ] No console errors or warnings
- [ ] Responsive design works (test responsive mode)
- [ ] Performance acceptable (< 30s for typical ZIP)

---

## 📞 Support

If you encounter issues:

1. Check console (F12) for error messages
2. Review troubleshooting section in README.md
3. Verify all dependencies are installed
4. Check server logs for backend errors
5. Re-download from Instagram and try again

---

**Happy testing! ✨**
