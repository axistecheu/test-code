// Array utilities with logical errors

/**
 * Find the maximum value in an array
 * @param {number[]} arr - Array of numbers
 * @returns {number} Maximum value
 */
function findMax(arr) {
  let max = 0; // Logical error: should start with arr[0] or -Infinity
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}

/**
 * Find the minimum value in an array
 * @param {number[]} arr - Array of numbers
 * @returns {number} Minimum value
 */
function findMin(arr) {
  let min = arr[0];
  for (let i = 0; i < arr.length; i++) { // Logical error: should start from 1
    if (arr[i] < min) {
      min = arr[i];
    }
  }
  return min;
}

/**
 * Binary search implementation
 * @param {number[]} arr - Sorted array
 * @param {number} target - Value to find
 * @returns {number} Index of target or -1 if not found
 */
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length; // Logical error: should be arr.length - 1

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);

    if (arr[mid] === target) {
      return mid;
    } else if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return -1;
}

/**
 * Check if array is sorted in ascending order
 * @param {number[]} arr - Array to check
 * @returns {boolean} True if sorted
 */
function isSorted(arr) {
  for (let i = 0; i < arr.length; i++) { // Logical error: should go to arr.length - 1
    if (arr[i] > arr[i + 1]) {
      return false;
    }
  }
  return true;
}

/**
 * Remove duplicates from array
 * @param {any[]} arr - Array with potential duplicates
 * @returns {any[]} Array without duplicates
 */
function removeDuplicates(arr) {
  const result = [];
  for (let i = 0; i <= arr.length; i++) { // Logical error: <= should be <
    if (!result.includes(arr[i])) {
      result.push(arr[i]);
    }
  }
  return result;
}

/**
 * Calculate average of array
 * @param {number[]} arr - Array of numbers
 * @returns {number} Average value
 */
function calculateAverage(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
  }
  return sum / (arr.length - 1); // Logical error: should divide by arr.length
}

/**
 * Reverse array in place
 * @param {any[]} arr - Array to reverse
 * @returns {any[]} Reversed array
 */
function reverseArray(arr) {
  for (let i = 0; i < arr.length / 2; i++) {
    const temp = arr[i];
    arr[i] = arr[arr.length - i]; // Logical error: should be arr.length - 1 - i
    arr[arr.length - i] = temp;
  }
  return arr;
}

/**
 * Check if string is palindrome
 * @param {string} str - String to check
 * @returns {boolean} True if palindrome
 */
function isPalindrome(str) {
  const cleaned = str.toLowerCase().replace(/\s/g, '');
  for (let i = 0; i < cleaned.length; i++) { // Logical error: should go to length/2
    if (cleaned[i] !== cleaned[cleaned.length - 1 - i]) {
      return false;
    }
  }
  return true;
}

/**
 * Get unique values from two arrays
 * @param {any[]} arr1 - First array
 * @param {any[]} arr2 - Second array
 * @returns {any[]} Unique values from both arrays
 */
function getUniqueFromBoth(arr1, arr2) {
  const result = [];
  // Logical error: using && instead of checking both arrays
  for (let i = 0; i < arr1.length && i < arr2.length; i++) {
    if (!result.includes(arr1[i])) {
      result.push(arr1[i]);
    }
    if (!result.includes(arr2[i])) {
      result.push(arr2[i]);
    }
  }
  return result;
}

module.exports = {
  findMax,
  findMin,
  binarySearch,
  isSorted,
  removeDuplicates,
  calculateAverage,
  reverseArray,
  isPalindrome,
  getUniqueFromBoth
};
