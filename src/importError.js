// Data processing module with import issues

// Import from non-existent module
const lodash = require('lodsh'); // Typo: should be 'lodash'

// Import from wrong relative path
const utils = require('./utilz'); // Wrong path: should be './utils'

// Import non-existent file
const config = require('./configuration'); // File doesn't exist

// Import from deep non-existent path
const helper = require('../helpers/assist'); // Wrong path

// ES6 import mixed with CommonJS (will cause issues in some environments)
import { validate } from './validators'; // File doesn't exist

/**
 * Process data using imported utilities
 * @param {any[]} data - Data to process
 * @returns {object} Processed result
 */
function processData(data) {
  // Using lodash that failed to import
  const sorted = lodash.orderBy(data, ['id'], ['asc']);

  // Using utils that failed to import
  const total = utils.sum(data.map(d => d.value));

  // Using config that failed to import
  const maxItems = config.getConfig('maxItems');

  return {
    items: sorted,
    total: total,
    maxItems: maxItems
  };
}

/**
 * Validate input using imported validator
 * @param {any} input - Input to validate
 * @returns {boolean} Validation result
 */
function validateInput(input) {
  return validate(input);
}

module.exports = {
  processData,
  validateInput
};
