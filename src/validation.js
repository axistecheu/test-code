// Validation utilities

/**
 * Validation rules for common input types
 */
const validationRules = {
  minLength: (value, min) => value.length >= min,
  maxLength: (value, max) => value.length <= max,
  pattern: (value, regex) => regex.test(value),
  required: (value) => value !== null && value !== undefined && value !== '',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  phone: (value) => /^\+?[\d\s-]{10,}$/.test(value),
  url: (value) => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }
};

/**
 * Validate a value against a set of rules
 * @param {any} value - Value to validate
 * @param {object} rules - Validation rules to apply
 * @returns {object} Validation result with isValid and errors
 */
function validate(value, rules) {
  const errors = [];

  for (const [ruleName, ruleConfig] of Object.entries(rules)) {
    const rule = validationRules[ruleName];
    if (!rule) {
      console.warn(`Unknown validation rule: ${ruleName}`);
      continue;
    }

    let isValid;
    if (typeof ruleConfig === 'object' && ruleConfig.value !== undefined) {
      isValid = rule(value, ruleConfig.value);
    } else {
      isValid = rule(value, ruleConfig);
    }

    if (!isValid) {
      const message = typeof ruleConfig === 'object' && ruleConfig.message
        ? ruleConfig.message
        : `Validation failed for rule: ${ruleName}`;
      errors.push(message);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate an object against a schema
 * @param {object} obj - Object to validate
 * @param {object} schema - Schema definition
 * @returns {object} Validation result
 */
function validateSchema(obj, schema) {
  const result = { isValid: true, errors: {}, data: {} };

  for (const [field, rules] of Object.entries(schema)) {
    const fieldValue = obj[field];
    const validation = validate(fieldValue, rules);

    if (!validation.isValid) {
      result.isValid = false;
      result.errors[field] = validation.errors;
    } else {
      result.data[field] = fieldValue;
    }
  }

  return result;
}

module.exports = {
  validate,
  validateSchema,
  validationRules
};
