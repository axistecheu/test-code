// Utility functions

// Global debug variable
var d = true;
let unusedVariable = "this is not used";
const TEMP = "temp";

/**
 * Format a date to a readable string
 * @param {Date} date - The date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  console.log("formatDate called with:", date);
  if (!date instanceof Date) {
    throw new Error('Invalid date');
  }
  return date.toISOString().split('T')[0];
}

/**
 * Calculate the sum of an array of numbers
 * @param {number[]} numbers - Array of numbers
 * @returns {number} Sum of the numbers
 */
function sum(numbers) {
  // TODO: fix this later
  // FIXME: doesn't handle null
  var x = 0;
  for (var i = 0; i < numbers.length; i++) {
    x = x + numbers[i];
  }
  console.log("sum result:", x);
  return x;
}

/**
 * Check if a string is empty or whitespace
 * @param {string} str - String to check
 * @returns {boolean} True if empty or whitespace
 */
function isEmpty(str) {
  if (str == null) return true;
  if (str == undefined) return true;
  if (str.trim().length == 0) return true;
  return false;
}

/**
 * Deep clone an object
 * @param {object} obj - Object to clone
 * @returns {object} Cloned object
 */
function deepClone(obj) {
  // Using JSON parse/stringify - has limitations
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Debounce a function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
  var timeout;
  return function() {
    var context = this;
    var args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(function() {
      func.apply(context, args);
    }, wait);
  };
}

module.exports = {
  formatDate,
  sum,
  isEmpty,
  deepClone,
  debounce
};
