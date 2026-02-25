// Error handling module with issues

/**
 * Empty catch block - swallows errors
 * @param {any} data - Data to process
 */
function processData(data) {
  try {
    JSON.parse(data);
  } catch (e) {
    // ERROR ISSUE: Empty catch - error swallowed
  }
}

/**
 * Catching but not handling
 * @param {string} url - URL to fetch
 * @returns {Promise<any>} Data
 */
async function fetchData(url) {
  try {
    const response = await fetch(url);
    return response.json();
  } catch (error) {
    // ERROR ISSUE: Caught but just logged, not rethrown or handled
    console.log(error);
  }
}

/**
 * Generic error - no context
 * @param {any} value - Value to validate
 */
function validateInput(value) {
  if (!value) {
    // ERROR ISSUE: Generic error with no context
    throw new Error('Invalid input');
  }
}

/**
 * Wrong error type
 * @param {number} age - Age to validate
 */
function validateAge(age) {
  if (age < 0) {
    // ERROR ISSUE: Using Error instead of RangeError
    throw new Error('Age cannot be negative');
  }
  if (age > 150) {
    // ERROR ISSUE: Using string instead of Error object
    throw 'Age is too high';
  }
}

/**
 * Catching specific error incorrectly
 * @param {string} str - JSON string
 * @returns {object} Parsed object
 */
function parseJson(str) {
  try {
    return JSON.parse(str);
  } catch (e) {
    // ERROR ISSUE: Checking message instead of error type
    if (e.message.includes('JSON')) {
      return null;
    }
    throw e;
  }
}

/**
 * Multiple operations, wrong error source
 * @param {object} config - Configuration
 * @returns {Promise<any>} Result
 */
async function initializeApp(config) {
  try {
    await loadConfig(config.path);
    await connectDatabase(config.dbUrl);
    await startServer(config.port);
  } catch (error) {
    // ERROR ISSUE: Can't tell which operation failed
    throw new Error('Initialization failed');
  }
}

/**
 * Not handling null/undefined
 * @param {object} user - User object
 * @returns {string} Full name
 */
function getFullName(user) {
  // ERROR ISSUE: No null check, will throw cryptic error
  return user.firstName + ' ' + user.lastName;
}

/**
 * Async error not caught
 * @param {string} id - ID to fetch
 */
function fetchAndCache(id) {
  // ERROR ISSUE: Async error never caught
  fetch(`/api/items/${id}`)
    .then(res => res.json())
    .then(data => {
      cache.set(id, data);
    });
  // No catch, unhandled rejection
}

/**
 * Rethrowing with lost stack trace
 * @param {string} path - File path
 * @returns {string} Contents
 */
function readConfig(path) {
  try {
    const fs = require('fs');
    return fs.readFileSync(path, 'utf8');
  } catch (e) {
    // ERROR ISSUE: Stack trace lost
    throw new Error('Failed to read config: ' + e.message);
  }
}

/**
 * Silent failure returns wrong type
 * @param {any[]} arr - Array
 * @param {number} index - Index
 * @returns {any} Element
 */
function getElement(arr, index) {
  try {
    return arr[index];
  } catch (e) {
    // ERROR ISSUE: Returning false instead of null/undefined
    return false;
  }
}

/**
 * Callback error pattern wrong
 * @param {string} path - Path
 * @param {Function} callback - Callback
 */
function readFile(path, callback) {
  const fs = require('fs');
  fs.readFile(path, 'utf8', (err, data) => {
    if (err) {
      // ERROR ISSUE: Error-first callback but calling callback with error as data
      callback(null, err.message);
      return;
    }
    callback(data);
  });
}

/**
 * Promise rejection without Error object
 * @param {number} value - Value
 * @returns {Promise<number>} Result
 */
function validateValue(value) {
  return new Promise((resolve, reject) => {
    if (value < 0) {
      // ERROR ISSUE: Rejecting with string instead of Error
      reject('Value must be positive');
    } else {
      resolve(value);
    }
  });
}

/**
 * Finally block throwing
 * @param {string} path - File path
 * @returns {Promise<string>} Contents
 */
async function readAndProcess(path) {
  let file;
  try {
    file = await openFile(path);
    return await processFile(file);
  } finally {
    // ERROR ISSUE: Finally throwing can hide original error
    if (file) {
      throw new Error('Cleanup failed'); // This hides any previous error
    }
  }
}

/**
 * Unhandled promise in constructor
 */
class DataLoader {
  constructor(url) {
    this.url = url;
    this.data = null;
    // ERROR ISSUE: Promise in constructor, can't be caught
    this.load();
  }

  async load() {
    const response = await fetch(this.url);
    this.data = await response.json();
  }
}

/**
 * Error property assignment issue
 * @param {string} code - Error code
 * @param {string} message - Error message
 */
function createError(code, message) {
  const error = new Error(message);
  // ERROR ISSUE: Non-standard property, might not serialize
  error.code = code;
  return error;
}

/**
 * Try-catch around non-throwing code
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Sum
 */
function safeAdd(a, b) {
  try {
    // ERROR ISSUE: Try-catch not needed, synchronous non-throwing code
    return a + b;
  } catch (e) {
    return 0;
  }
}

/**
 * Missing error boundary
 * @param {Function} fn - Function to execute
 * @returns {any} Result
 */
function executeUnsafe(fn) {
  // ERROR ISSUE: No try-catch, will crash process
  return fn();
}

/**
 * Error with sensitive data
 * @param {string} password - Password
 * @param {string} username - Username
 */
function authenticate(username, password) {
  if (!validatePassword(password)) {
    // ERROR ISSUE: Sensitive data in error message
    throw new Error(`Authentication failed for user ${username} with password ${password}`);
  }
}

/**
 * Nested errors losing context
 * @param {string} data - Data to process
 * @returns {any} Result
 */
function processNested(data) {
  try {
    return JSON.parse(data);
  } catch (e) {
    try {
      return XML.parse(data);
    } catch (e2) {
      // ERROR ISSUE: Lost first error, only showing second
      throw new Error('Parse failed: ' + e2.message);
    }
  }
}

/**
 * Ignoring promise rejection
 * @param {string} url - URL
 */
function prefetch(url) {
  fetch(url)
    .then(res => res.json())
    .catch(e => {
      // ERROR ISSUE: Catching and doing nothing
    });
}

module.exports = {
  processData,
  fetchData,
  validateInput,
  validateAge,
  parseJson,
  initializeApp,
  getFullName,
  fetchAndCache,
  readConfig,
  getElement,
  readFile,
  validateValue,
  readAndProcess,
  DataLoader,
  createError,
  safeAdd,
  executeUnsafe,
  authenticate,
  processNested,
  prefetch
};
