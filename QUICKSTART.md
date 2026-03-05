# Quick Start Guide

## ⚡ Get Running in 3 Steps

### 1️⃣ Install Dependencies

Open a terminal in the project folder and run:

```bash
npm install
```

Wait for all packages to download (takes 1-2 minutes).

### 2️⃣ Start the Server

```bash
npm start
```

You should see:
```
🚀 Instagram Analyzer running at http://localhost:3000
```

### 3️⃣ Open in Browser

Go to: **http://localhost:3000**

---

## 🎯 Using the Application

1. **Upload**: Click "Choose ZIP File" and select your Instagram data export ZIP
   - Get this from Instagram Settings → Download Your Info
   
2. **Wait**: Let it process (usually 10-30 seconds)
   
3. **View**: See your engagement analytics on the dashboard
   
4. **Export**: Click any "Export to CSV" button to download lists

---

## 🛠️ Development Mode

For automatic reloading while developing:

```bash
npm run dev
```

This uses `nodemon` to restart the server whenever you change files.

---

## ❓ Common Issues

**Port 3000 already in use?**
- Change the port in `server.js` line 5

**Module not found?**
- Run `npm install` again

**ZIP processing error?**
- Make sure you're uploading a valid Instagram ZIP file

---

## 📚 Full Documentation

See `README.md` for complete documentation, features, and API details.

---

**That's it! Happy analyzing! 📊**
