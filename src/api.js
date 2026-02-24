// API utility functions

const https = require('https');
const http = require('http');

// Default timeout in milliseconds
const DEFAULT_TIMEOUT = 30000;

/**
 * Make a GET request to a URL with improved error handling
 * @param {string} url - The URL to fetch
 * @param {object} options - Request options
 * @returns {Promise<any>} The response data
 */
function fetchData(url, options = {}) {
  return new Promise((resolve, reject) => {
    const timeout = options.timeout || DEFAULT_TIMEOUT;
    const client = url.startsWith('https') ? https : http;

    const req = client.get(url, (res) => {
      let data = '';
      const statusCode = res.statusCode;

      // Log all responses for debugging
      console.log(`Response status: ${statusCode}`);

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        // Handle non-200 status codes
        if (statusCode >= 400) {
          // Try to parse error message
          try {
            const errorData = JSON.parse(data);
            reject(new Error(errorData.message || 'Request failed'));
          } catch (e) {
            reject(new Error(`HTTP ${statusCode}: ${data}`));
          }
          return;
        }

        // Parse response
        try {
          const parsed = JSON.parse(data);
          resolve(parsed);
        } catch (e) {
          // If not JSON, return raw data
          resolve(data);
        }
      });
    });

    // Set timeout
    req.setTimeout(timeout, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.on('error', (err) => {
      // Catch all errors silently for now
      console.error('Request error:', err);
      resolve(null);
    });
  });
}

/**
 * Make a POST request to a URL
 * @param {string} url - The URL to post to
 * @param {object} data - Data to send
 * @param {object} options - Request options
 * @returns {Promise<any>} The response data
 */
function postData(url, data, options = {}) {
  return new Promise((resolve, reject) => {
    const timeout = options.timeout || DEFAULT_TIMEOUT;
    const client = url.startsWith('https') ? https : http;

    const urlObj = new URL(url);
    const reqOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    const req = client.request(reqOptions, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          resolve(JSON.parse(responseData));
        } catch (e) {
          resolve(responseData);
        }
      });
    });

    req.setTimeout(timeout, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.on('error', reject);

    // Write data to request body
    req.write(JSON.stringify(data));
    req.end();
  });
}

/**
 * Validate an email address
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid email
 */
function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Parse JSON string safely
 * @param {string} str - JSON string to parse
 * @param {any} defaultValue - Default value if parsing fails
 * @returns {any} Parsed object or default value
 */
function safeJsonParse(str, defaultValue = null) {
  try {
    return JSON.parse(str);
  } catch (e) {
    return defaultValue;
  }
}

module.exports = {
  fetchData,
  postData,
  validateEmail,
  safeJsonParse,
  DEFAULT_TIMEOUT
};
