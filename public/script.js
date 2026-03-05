/**
 * Instagram Analyzer - Upload Page Script
 * Handles file selection and upload to the server
 */

const uploadBtn = document.getElementById('uploadBtn');
const zipInput = document.getElementById('zipInput');
const fileName = document.getElementById('fileName');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');

/**
 * Handle upload button click
 */
uploadBtn.addEventListener('click', () => {
  zipInput.click();
});

/**
 * Handle file selection
 */
zipInput.addEventListener('change', (e) => {
  const file = e.target.files[0];

  if (!file) {
    fileName.textContent = 'No file selected';
    return;
  }

  // Validate file type
  if (!file.name.endsWith('.zip')) {
    showError('Please select a valid ZIP file');
    zipInput.value = '';
    fileName.textContent = 'No file selected';
    return;
  }

  // Validate file size (100MB limit)
  const maxSize = 100 * 1024 * 1024;
  if (file.size > maxSize) {
    showError('File is too large. Maximum size is 100MB');
    zipInput.value = '';
    fileName.textContent = 'No file selected';
    return;
  }

  fileName.textContent = `✓ ${file.name} (${formatFileSize(file.size)})`;
  clearError();

  // Automatically upload
  uploadFile(file);
});

/**
 * Upload file to server
 */
async function uploadFile(file) {
  const formData = new FormData();
  formData.append('zipFile', file);

  try {
    showLoading(true);
    clearError();

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }

    if (data.success && data.analytics) {
      // Store analytics in session storage
      sessionStorage.setItem('analyticsData', JSON.stringify(data.analytics));
      
      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 500);
    } else {
      throw new Error('Invalid response from server');
    }

  } catch (error) {
    console.error('Upload error:', error);
    showError(error.message);
    zipInput.value = '';
    fileName.textContent = 'No file selected';
  } finally {
    showLoading(false);
  }
}

/**
 * Show or hide loading spinner
 */
function showLoading(show) {
  if (show) {
    loadingSpinner.classList.remove('hidden');
  } else {
    loadingSpinner.classList.add('hidden');
  }
}

/**
 * Show error message
 */
function showError(message) {
  errorMessage.textContent = '❌ ' + message;
  errorMessage.classList.remove('hidden');
}

/**
 * Clear error message
 */
function clearError() {
  errorMessage.classList.add('hidden');
  errorMessage.textContent = '';
}

/**
 * Format file size for display
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Drag and drop support
const uploadBox = document.querySelector('.upload-box');

uploadBox.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadBox.style.borderColor = 'var(--primary-color)';
  uploadBox.style.background = 'rgba(225, 48, 108, 0.05)';
});

uploadBox.addEventListener('dragleave', () => {
  uploadBox.style.borderColor = 'var(--border-color)';
  uploadBox.style.background = 'var(--light-bg)';
});

uploadBox.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadBox.style.borderColor = 'var(--border-color)';
  uploadBox.style.background = 'var(--light-bg)';

  const files = e.dataTransfer.files;
  if (files.length > 0) {
    const file = files[0];
    if (file.name.endsWith('.zip')) {
      fileName.textContent = `✓ ${file.name} (${formatFileSize(file.size)})`;
      uploadFile(file);
    } else {
      showError('Please drop a ZIP file');
    }
  }
});
