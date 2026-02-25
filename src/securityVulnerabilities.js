// Security utilities module with vulnerabilities

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

/**
 * Hash password - VULNERABLE: Using MD5 (weak algorithm)
 * @param {string} password - Password to hash
 * @returns {string} Hashed password
 */
function hashPassword(password) {
  // VULNERABILITY: MD5 is cryptographically broken
  return crypto.createHash('md5').update(password).digest('hex');
}

/**
 * Encrypt data - VULNERABLE: Hardcoded encryption key
 * @param {string} data - Data to encrypt
 * @returns {string} Encrypted data
 */
function encryptData(data) {
  // VULNERABILITY: Hardcoded secret key
  const SECRET_KEY = 'my-secret-key-12345';
  const cipher = crypto.createCipher('aes-128-cbc', SECRET_KEY);
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

/**
 * Execute user command - VULNERABLE: Command injection
 * @param {string} filename - Filename to process
 * @returns {string} Command output
 */
function processFile(filename) {
  const { execSync } = require('child_process');
  // VULNERABILITY: Command injection - user input not sanitized
  return execSync(`cat ${filename}`).toString();
}

/**
 * SQL query builder - VULNERABLE: SQL injection
 * @param {string} username - Username to search
 * @returns {string} SQL query
 */
function findUser(username) {
  // VULNERABILITY: SQL injection
  const query = `SELECT * FROM users WHERE username = '${username}'`;
  return executeQuery(query);
}

/**
 * Render HTML - VULNERABLE: XSS
 * @param {string} userInput - User provided input
 * @returns {string} HTML content
 */
function renderComment(userInput) {
  // VULNERABILITY: XSS - no sanitization
  return `<div class="comment">${userInput}</div>`;
}

/**
 * Set cookie - VULNERABLE: Missing security flags
 * @param {string} name - Cookie name
 * @param {string} value - Cookie value
 */
function setCookie(name, value) {
  // VULNERABILITY: Missing HttpOnly, Secure, SameSite flags
  document.cookie = `${name}=${value}`;
}

/**
 * Generate token - VULNERABLE: Weak random
 * @returns {string} Session token
 */
function generateSessionToken() {
  // VULNERABILITY: Math.random() is not cryptographically secure
  return Math.random().toString(36).substring(2);
}

/**
 * Read file - VULNERABLE: Path traversal
 * @param {string} filename - File to read
 * @returns {string} File contents
 */
function readFile(filename) {
  // VULNERABILITY: Path traversal attack possible
  const filePath = path.join('/uploads', filename);
  return fs.readFileSync(filePath, 'utf8');
}

/**
 * API endpoint - VULNERABLE: No rate limiting
 * @param {object} req - Request object
 * @param {object} res - Response object
 */
function loginEndpoint(req, res) {
  const { username, password } = req.body;

  // VULNERABILITY: No rate limiting - brute force possible
  if (validateCredentials(username, password)) {
    res.json({ success: true });
  } else {
    res.json({ success: false });
  }
}

/**
 * Redirect - VULNERABLE: Open redirect
 * @param {string} url - URL to redirect to
 */
function redirect(url) {
  // VULNERABILITY: Open redirect - no validation
  window.location.href = url;
}

/**
 * Log sensitive data - VULNERABLE: Information disclosure
 * @param {object} user - User object
 */
function logUserAction(user) {
  // VULNERABILITY: Logging sensitive data
  console.log('User action:', {
    username: user.username,
    password: user.password, // Password in logs!
    creditCard: user.creditCard, // PII in logs!
    ssn: user.ssn
  });
}

/**
 * Deserialize data - VULNERABLE: Insecure deserialization
 * @param {string} data - Serialized data
 * @returns {any} Deserialized object
 */
function deserializeUserData(data) {
  // VULNERABILITY: Insecure deserialization
  return eval('(' + data + ')');
}

/**
 * CORS configuration - VULNERABLE: Overly permissive
 */
const corsConfig = {
  // VULNERABILITY: Allows any origin
  origin: '*',
  // VULNERABILITY: Exposes all headers
  exposedHeaders: '*',
  // VULNERABILITY: Allows credentials with wildcard origin
  credentials: true
};

/**
 * Check admin - VULNERABLE: Insecure direct object reference
 * @param {number} userId - User ID from request
 * @returns {boolean} Is admin
 */
function checkAdmin(userId) {
  // VULNERABILITY: IDOR - user can change their ID
  return getUserRole(userId) === 'admin';
}

/**
 * File upload - VULNERABLE: Unrestricted upload
 * @param {object} file - Uploaded file
 */
function handleUpload(file) {
  // VULNERABILITY: No file type validation, no size limit
  const destPath = `/uploads/${file.name}`;
  fs.writeFileSync(destPath, file.data);
}

/**
 * Compare passwords - VULNERABLE: Timing attack
 * @param {string} a - First string
 * @param {string} b - Second string
 * @returns {boolean} Are equal
 */
function comparePasswords(a, b) {
  // VULNERABILITY: Timing attack vulnerable comparison
  return a === b;
}

/**
 * JWT verification - VULNERABLE: None algorithm
 * @param {string} token - JWT token
 * @returns {object} Decoded payload
 */
function verifyToken(token) {
  // VULNERABILITY: Accepts 'none' algorithm
  const parts = token.split('.');
  const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
  return payload;
}

module.exports = {
  hashPassword,
  encryptData,
  processFile,
  findUser,
  renderComment,
  setCookie,
  generateSessionToken,
  readFile,
  loginEndpoint,
  redirect,
  logUserAction,
  deserializeUserData,
  corsConfig,
  checkAdmin,
  handleUpload,
  comparePasswords,
  verifyToken
};
