// Data processing module with performance issues

const _ = require('lodash');

/**
 * Find duplicates - O(n^2) complexity
 * @param {any[]} arr - Array to check
 * @returns {any[]} Duplicate values
 */
function findDuplicates(arr) {
  const duplicates = [];
  // PERFORMANCE: O(n^2) - nested loop
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j] && !duplicates.includes(arr[i])) {
        duplicates.push(arr[i]);
      }
    }
  }
  return duplicates;
}

/**
 * Check if array contains value - O(n) instead of O(1)
 * @param {any[]} arr - Array to search
 * @param {any} value - Value to find
 * @returns {boolean} Found or not
 */
function contains(arr, value) {
  // PERFORMANCE: O(n) lookup - should use Set
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === value) {
      return true;
    }
  }
  return false;
}

/**
 * Process users - N+1 query problem
 * @param {number[]} userIds - User IDs
 * @returns {object[]} User data
 */
async function fetchUsersWithPosts(userIds) {
  const users = [];
  // PERFORMANCE: N+1 query problem
  for (const userId of userIds) {
    const user = await fetch(`/api/users/${userId}`);
    const posts = await fetch(`/api/users/${userId}/posts`); // N queries
    const comments = await fetch(`/api/users/${userId}/comments`); // N more
    users.push({ ...user, posts, comments });
  }
  return users;
}

/**
 * Sort large array - inefficient algorithm
 * @param {number[]} arr - Array to sort
 * @returns {number[]} Sorted array
 */
function sortNumbers(arr) {
  // PERFORMANCE: Bubble sort O(n^2) - should use native sort O(n log n)
  const result = [...arr];
  for (let i = 0; i < result.length; i++) {
    for (let j = 0; j < result.length - i - 1; j++) {
      if (result[j] > result[j + 1]) {
        const temp = result[j];
        result[j] = result[j + 1];
        result[j + 1] = temp;
      }
    }
  }
  return result;
}

/**
 * Find in sorted array - not using binary search
 * @param {number[]} arr - Sorted array
 * @param {number} target - Value to find
 * @returns {number} Index or -1
 */
function findInSorted(arr, target) {
  // PERFORMANCE: O(n) - should use binary search O(log n)
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) {
      return i;
    }
  }
  return -1;
}

/**
 * String concatenation in loop - O(n^2)
 * @param {string[]} parts - String parts
 * @returns {string} Concatenated string
 */
function buildString(parts) {
  // PERFORMANCE: String concatenation creates new string each time
  let result = '';
  for (const part of parts) {
    result += part; // Each += creates new string
  }
  return result;
}

/**
 * Create object in loop - repeated allocation
 * @param {any[]} data - Input data
 * @returns {object[]} Processed data
 */
function processData(data) {
  // PERFORMANCE: Creating new objects unnecessarily
  return data.map(item => {
    // Creating new Date object for each item
    const now = new Date();
    return {
      ...item,
      processedAt: now.toISOString(),
      processedAtLocal: now.toLocaleString(),
      timestamp: now.getTime()
    };
  });
}

/**
 * Filter and map separately - iterates twice
 * @param {any[]} items - Items to process
 * @returns {any[]} Processed items
 */
function getActiveNames(items) {
  // PERFORMANCE: Two iterations instead of one
  return items
    .filter(item => item.active) // First iteration
    .map(item => item.name); // Second iteration
}

/**
 * Deep clone in loop - expensive operation
 * @param {object[]} items - Items to clone
 * @returns {object[]} Cloned items
 */
function cloneItems(items) {
  // PERFORMANCE: JSON.parse/stringify is slow
  return items.map(item => JSON.parse(JSON.stringify(item)));
}

/**
 * Recalculate on every call - no memoization
 * @param {number} n - Fibonacci index
 * @returns {number} Fibonacci number
 */
function fibonacci(n) {
  // PERFORMANCE: Exponential time - no memoization
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

/**
 * Parse JSON repeatedly - no caching
 * @param {string} jsonStr - JSON string
 * @param {string} key - Key to access
 * @returns {any} Value
 */
function getValueFromJson(jsonStr, key) {
  // PERFORMANCE: Parsing same JSON multiple times
  const data = JSON.parse(jsonStr);
  return data[key];
}

/**
 * Create regex in loop - repeated compilation
 * @param {string[]} patterns - Regex patterns
 * @param {string} text - Text to search
 * @returns {boolean} Any match
 */
function matchesAny(patterns, text) {
  // PERFORMANCE: Compiling regex in loop
  for (const pattern of patterns) {
    const regex = new RegExp(pattern, 'gi'); // Compiled each iteration
    if (regex.test(text)) {
      return true;
    }
  }
  return false;
}

/**
 * Access nested property repeatedly
 * @param {object} data - Data object
 * @param {string[]} keys - Keys to access
 * @returns {any[]} Values
 */
function getNestedValues(data, keys) {
  // PERFORMANCE: Repeated deep property access
  return keys.map(key => {
    // This deep access is repeated for each key
    return data && data.level1 && data.level1.level2 && data.level1.level2[key];
  });
}

/**
 * Unnecessary lodash usage
 * @param {any[]} arr - Array
 * @returns {any[]} Reversed array
 */
function reverseArray(arr) {
  // PERFORMANCE: Using lodash for native operation
  return _.reverse([...arr]); // Should use arr.reverse()
}

/**
 * Map to array then find - wasteful
 * @param {object[]} users - Users
 * @param {string} email - Email to find
 * @returns {object} User or null
 */
function findByEmail(users, email) {
  // PERFORMANCE: Creates array just to find one
  return users
    .map(u => ({ ...u, email: u.email.toLowerCase() }))
    .find(u => u.email === email.toLowerCase());
}

/**
 * Sync operations blocking event loop
 * @param {string[]} filePaths - Files to read
 * @returns {string[]} File contents
 */
function readAllFiles(filePaths) {
  // PERFORMANCE: Blocking synchronous operations
  return filePaths.map(path => {
    const fs = require('fs');
    return fs.readFileSync(path, 'utf8'); // Blocks event loop
  });
}

/**
 * Large array spread - memory inefficient
 * @param {any[]} arr1 - First array
 * @param {any[]} arr2 - Second array
 * @returns {any[]} Combined array
 */
function combineLargeArrays(arr1, arr2) {
  // PERFORMANCE: Spread creates copy of entire array
  return [...arr1, ...arr2];
}

module.exports = {
  findDuplicates,
  contains,
  fetchUsersWithPosts,
  sortNumbers,
  findInSorted,
  buildString,
  processData,
  getActiveNames,
  cloneItems,
  fibonacci,
  getValueFromJson,
  matchesAny,
  getNestedValues,
  reverseArray,
  findByEmail,
  readAllFiles,
  combineLargeArrays
};
