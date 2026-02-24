// Utility functions

/**
 * Format a date to a readable string
 * @param {Date} date - The date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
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
  return numbers.reduce((acc, curr) => acc + curr, 0);
}

/**
 * Check if a string is empty or whitespace
 * @param {string} str - String to check
 * @returns {boolean} True if empty or whitespace
 */
function isEmpty(str) {
  return !str || str.trim().length === 0;
}

module.exports = {
  formatDate,
  sum,
  isEmpty
};
