// Configuration module

const config = {
  apiUrl: 'https://api.example.com',
  timeout: 5000,
  maxRetries: 3,
  debug: false,
  version: '1.0.0'
};

/**
 * Get configuration value by key
 * @param {string} key - Configuration key
 * @returns {any} Configuration value
 */
function getConfig(key) {
  return config[key];
}

/**
 * Set configuration value
 * @param {string} key - Configuration key
 * @param {any} value - Configuration value
 */
function setConfig(key, value) {
  config[key] = value;
}

module.exports = {
  config,
  getConfig,
  setConfig
};
