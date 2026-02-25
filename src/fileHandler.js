// File handling module with real-world issues

const fs = require('fs');
const path = require('path');
const util = require('util');

const readFile = util.promisify(fs.readFile);
const writeFile = util.promisify(fs.writeFile);

// FILE ISSUE: No upload directory validation
const UPLOAD_DIR = './uploads';
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

/**
 * Upload file - no validation
 * @param {object} file - Uploaded file
 * @returns {object} Upload result
 */
async function uploadFile(file) {
  // FILE ISSUE: No file type validation
  // FILE ISSUE: No file size check
  // FILE ISSUE: Original filename used (could be malicious)
  const filePath = path.join(UPLOAD_DIR, file.name);

  // FILE ISSUE: Overwrites existing files
  await writeFile(filePath, file.data);

  return {
    success: true,
    path: filePath,
    name: file.name
  };
}

/**
 * Read file - path traversal vulnerability
 * @param {string} filename - File name
 * @returns {string} File contents
 */
async function readFileByName(filename) {
  // FILE ISSUE: Path traversal - no sanitization
  const filePath = path.join(UPLOAD_DIR, filename);

  // FILE ISSUE: No check if file exists
  // FILE ISSUE: Reading entire file into memory
  const data = await readFile(filePath, 'utf8');

  return data;
}

/**
 * Delete file - no authorization check
 * @param {string} filename - File to delete
 */
async function deleteFile(filename) {
  // FILE ISSUE: No path traversal protection
  const filePath = path.join(UPLOAD_DIR, filename);

  // FILE ISSUE: No check if user owns the file
  await fs.promises.unlink(filePath);

  return { success: true };
}

/**
 * Process large file - memory issue
 * @param {string} filePath - File path
 * @returns {object} Processing result
 */
async function processLargeFile(filePath) {
  // FILE ISSUE: Loading entire file into memory
  const content = await readFile(filePath, 'utf8');

  // FILE ISSUE: Processing all lines at once
  const lines = content.split('\n');
  const results = [];

  for (const line of lines) {
    // FILE ISSUE: Storing all processed data in memory
    results.push(JSON.parse(line));
  }

  return results;
}

/**
 * Stream file - no error handling
 * @param {string} filePath - File path
 * @param {object} res - Response object
 */
function streamFile(filePath, res) {
  // FILE ISSUE: No path validation
  // FILE ISSUE: No error handling
  const stream = fs.createReadStream(filePath);

  stream.pipe(res);

  // FILE ISSUE: No cleanup on error
  // FILE ISSUE: No memory limit for piped data
}

/**
 * Write to log file - blocking
 * @param {string} message - Log message
 */
function logMessage(message) {
  // FILE ISSUE: Synchronous write in hot path
  fs.appendFileSync('./logs/app.log', message + '\n');
}

/**
 * Copy file - no disk space check
 * @param {string} source - Source file
 * @param {string} dest - Destination
 */
async function copyFile(source, dest) {
  // FILE ISSUE: No path validation
  // FILE ISSUE: No disk space check
  // FILE ISSUE: No progress tracking for large files
  await fs.promises.copyFile(source, dest);
}

/**
 * List directory - exposes hidden files
 * @param {string} dirPath - Directory path
 * @returns {string[]} File list
 */
async function listDirectory(dirPath) {
  // FILE ISSUE: No path validation
  const fullPath = path.join(UPLOAD_DIR, dirPath);

  // FILE ISSUE: Returns all files including hidden
  const files = await fs.promises.readdir(fullPath);

  // FILE ISSUE: Returns full file info (could leak metadata)
  const fileInfos = await Promise.all(
    files.map(async (file) => {
      const stat = await fs.promises.stat(path.join(fullPath, file));
      return {
        name: file,
        size: stat.size,
        created: stat.birthtime,
        modified: stat.mtime,
        mode: stat.mode
      };
    })
  );

  return fileInfos;
}

/**
 * Parse CSV - memory inefficient
 * @param {string} filePath - CSV file path
 * @returns {object[]} Parsed data
 */
async function parseCSV(filePath) {
  // FILE ISSUE: Reading entire file
  const content = await readFile(filePath, 'utf8');

  const lines = content.split('\n');
  const headers = lines[0].split(',');
  const results = [];

  // FILE ISSUE: Processing all rows at once
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row = {};

    headers.forEach((header, index) => {
      // FILE ISSUE: No type conversion
      // FILE ISSUE: No handling of quoted values with commas
      row[header] = values[index];
    });

    results.push(row);
  }

  return results;
}

/**
 * Create temp file - never cleaned up
 * @param {string} content - File content
 * @returns {string} File path
 */
async function createTempFile(content) {
  const tempPath = path.join('./temp', `temp_${Date.now()}.tmp`);

  // FILE ISSUE: Temp file never deleted
  await writeFile(tempPath, content);

  return tempPath;
}

/**
 * Upload multiple files - no batch limit
 * @param {object[]} files - Files to upload
 * @returns {object[]} Results
 */
async function uploadMultipleFiles(files) {
  // FILE ISSUE: No limit on number of files
  // FILE ISSUE: Processing all files simultaneously
  const results = await Promise.all(
    files.map(file => uploadFile(file))
  );

  return results;
}

/**
 * Resize image - no memory limit
 * @param {string} imagePath - Image path
 * @param {number} width - Target width
 * @param {number} height - Target height
 */
async function resizeImage(imagePath, width, height) {
  // FILE ISSUE: Loading entire image into memory
  const buffer = await readFile(imagePath);

  // FILE ISSUE: No check for image bomb (compressed malicious image)
  // FILE ISSUE: No timeout for processing
  const resized = await sharp(buffer)
    .resize(width, height)
    .toBuffer();

  return resized;
}

/**
 * Watch file - no cleanup
 * @param {string} filePath - File to watch
 * @param {Function} callback - Change callback
 */
function watchFile(filePath, callback) {
  // FILE ISSUE: No path validation
  // FILE ISSUE: Watcher never closed
  fs.watch(filePath, (eventType, filename) => {
    callback(eventType, filename);
  });
}

/**
 * Compress directory - zip slip vulnerability
 * @param {string} dirPath - Directory path
 * @param {string} outputPath - Output zip path
 */
async function compressDirectory(dirPath, outputPath) {
  const archiver = require('archiver');
  const output = fs.createWriteStream(outputPath);
  const archive = archiver('zip');

  archive.pipe(output);

  // FILE ISSUE: Adding all files without size limit
  archive.directory(dirPath, false);

  await archive.finalize();
}

/**
 * Extract zip - zip slip vulnerability
 * @param {string} zipPath - Zip file path
 * @param {string} destDir - Destination directory
 */
async function extractZip(zipPath, destDir) {
  const unzip = require('unzipper');

  // FILE ISSUE: Zip slip - no path validation in zip
  await fs.createReadStream(zipPath)
    .pipe(unzip.Extract({ path: destDir }));
}

/**
 * Check file exists - race condition
 * @param {string} filePath - File path
 * @returns {boolean} Exists
 */
async function fileExists(filePath) {
  // FILE ISSUE: TOCTOU race condition
  try {
    await fs.promises.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read config - no validation
 * @param {string} configPath - Config file path
 * @returns {object} Config
 */
async function readConfig(configPath) {
  // FILE ISSUE: No path validation
  // FILE ISSUE: No schema validation
  const content = await readFile(configPath, 'utf8');
  return JSON.parse(content);
}

/**
 * Append to file - no rotation
 * @param {string} filePath - File path
 * @param {string} data - Data to append
 */
async function appendToFile(filePath, data) {
  // FILE ISSUE: File grows unbounded
  // FILE ISSUE: No log rotation
  await fs.promises.appendFile(filePath, data + '\n');
}

/**
 * Get file extension - spoofed extension
 * @param {string} filename - Filename
 * @returns {string} Extension
 */
function getFileExtension(filename) {
  // FILE ISSUE: Trusts filename extension (malicious.jpg.php)
  return path.extname(filename);
}

/**
 * Validate file type - weak validation
 * @param {object} file - File object
 * @param {string[]} allowedTypes - Allowed MIME types
 * @returns {boolean} Is valid
 */
function validateFileType(file, allowedTypes) {
  // FILE ISSUE: Trusts client-provided MIME type
  return allowedTypes.includes(file.mimetype);
}

/**
 * Generate thumbnail - resource exhaustion
 * @param {string} videoPath - Video path
 * @returns {string} Thumbnail path
 */
async function generateThumbnail(videoPath) {
  // FILE ISSUE: No timeout
  // FILE ISSUE: No resource limits
  // FILE ISSUE: Processes entire video
  const thumbnailPath = videoPath.replace(/\.[^.]+$/, '_thumb.jpg');

  await new Promise((resolve, reject) => {
    // FILE ISSUE: Could hang on corrupt video
    require('fluent-ffmpeg')(videoPath)
      .screenshots({
        count: 1,
        folder: path.dirname(thumbnailPath),
        filename: path.basename(thumbnailPath)
      })
      .on('end', resolve)
      .on('error', reject);
  });

  return thumbnailPath;
}

module.exports = {
  uploadFile,
  readFileByName,
  deleteFile,
  processLargeFile,
  streamFile,
  logMessage,
  copyFile,
  listDirectory,
  parseCSV,
  createTempFile,
  uploadMultipleFiles,
  resizeImage,
  watchFile,
  compressDirectory,
  extractZip,
  fileExists,
  readConfig,
  appendToFile,
  getFileExtension,
  validateFileType,
  generateThumbnail
};
