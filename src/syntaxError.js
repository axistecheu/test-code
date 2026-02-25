// Calculator module with syntax errors

/**
 * Add two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Sum of a and b
 */
function add(a, b {
  return a + b;
}

/**
 * Subtract two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Difference
 */
function subtract(a, b) {
  return a - b
}

/**
 * Multiply two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Product
 */
function multiply(a, b) {
  if (a === 0 || b === 0 {
    return 0;
  }
  return a * b;
}

/**
 * Divide two numbers
 * @param {number} a - Dividend
 * @param {number} b - Divisor
 * @returns {number} Quotient
 */
function divide(a, b) {
  if b === 0 {
    throw new Error('Division by zero');
  }
  return a / b;
}

/**
 * Calculate power
 * @param {number} base - Base number
 * @param {number} exponent - Exponent
 * @returns {number} Result
 */
function power(base, exponent) {
  let result = 1;
  for (let i = 0 i < exponent; i++) {
    result *= base;
  }
  return result;
}

/**
 * Calculate factorial
 * @param {number} n - Number to calculate factorial
 * @returns {number} Factorial result
 */
function factorial(n) {
  if (n < 0) {
    throw new Error('Negative numbers not allowed')
  }
  if n === 0 {
    return 1;
  }
  return n * factorial(n - 1);
}

// Object with syntax errors
const calculator = {
  add: add,
  subtract: subtract,
  multiply: multiply,
  divide: divide,
  power: power
  factorial: factorial  // Missing comma
};

// Array with syntax error
const operations = [
  'add',
  'subtract',
  'multiply',
  'divide'
  'power',    // Missing comma
  'factorial'
];

module.exports = {
  add,
  subtract,
  multiply,
  divide,
  power,
  factorial,
  calculator,
  operations
};
