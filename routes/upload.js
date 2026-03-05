const express = require('express');
const multer = require('multer');
const path = require('path');
const { analyzeInstagramData, exportToCSV } = require('../controllers/analytics');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Only accept ZIP files
    if (file.mimetype === 'application/zip' || file.originalname.endsWith('.zip')) {
      cb(null, true);
    } else {
      cb(new Error('Only ZIP files are allowed'));
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

/**
 * POST /api/upload
 * Handle ZIP file upload and analysis
 */
router.post('/upload', upload.single('zipFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Analyze the uploaded ZIP file
    const result = await analyzeInstagramData(req.file.path);

    res.json(result);

  } catch (error) {
    console.error('Upload error:', error);
    res.status(error.status || 500).json({
      success: false,
      message: error.message || 'An error occurred during upload'
    });
  }
});

/**
 * POST /api/export
 * Export lists to CSV format
 */
router.post('/export', (req, res) => {
  try {
    const { data, listType } = req.body;

    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid data provided'
      });
    }

    const csvContent = exportToCSV(data, listType);

    // Set headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="instagram-${listType || 'data'}-${Date.now()}.csv"`);

    res.send(csvContent);

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'An error occurred during export'
    });
  }
});

module.exports = router;
