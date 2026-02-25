// Third-party integrations module with real-world issues

const axios = require('axios');
const crypto = require('crypto');

// INTEGRATION ISSUE: Hardcoded API keys
const STRIPE_API_KEY = 'sk_live_xxxxxxxxxxxxx';
const SENDGRID_API_KEY = 'SG.xxxxxxxxxxxxx';
const SLACK_WEBHOOK_URL = 'https://hooks.slack.com/services/xxx/xxx/xxx';

/**
 * Call external API - no timeout
 * @param {string} url - API URL
 * @param {object} data - Request data
 * @returns {Promise<object>} Response
 */
async function callExternalApi(url, data) {
  // INTEGRATION ISSUE: No timeout - can hang forever
  // INTEGRATION ISSUE: No retry logic
  // INTEGRATION ISSUE: No circuit breaker
  const response = await axios.post(url, data);

  return response.data;
}

/**
 * Send email - no rate limiting
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} body - Email body
 */
async function sendEmail(to, subject, body) {
  // INTEGRATION ISSUE: No rate limiting consideration
  // INTEGRATION ISSUE: No batching for bulk emails
  const response = await axios.post('https://api.sendgrid.com/v3/mail/send', {
    personalizations: [{ to: [{ email: to }] }],
    from: { email: 'noreply@example.com' },
    subject,
    content: [{ type: 'text/plain', value: body }]
  }, {
    headers: {
      'Authorization': `Bearer ${SENDGRID_API_KEY}`
    }
  });

  // INTEGRATION ISSUE: Not checking response status
  return response.data;
}

/**
 * Process payment - no idempotency
 * @param {number} amount - Payment amount
 * @param {string} token - Payment token
 * @returns {Promise<object>} Payment result
 */
async function processPayment(amount, token) {
  // INTEGRATION ISSUE: No idempotency key - duplicate charges possible
  // INTEGRATION ISSUE: No retry with idempotency
  const response = await axios.post('https://api.stripe.com/v1/charges', {
    amount: amount * 100, // Convert to cents
    currency: 'usd',
    source: token
  }, {
    headers: {
      'Authorization': `Bearer ${STRIPE_API_KEY}`
    }
  });

  // INTEGRATION ISSUE: Not handling declined cards properly
  return response.data;
}

/**
 * Retry logic - exponential backoff issue
 * @param {Function} fn - Function to retry
 * @param {number} retries - Number of retries
 * @returns {Promise<any>} Result
 */
async function retryWithBackoff(fn, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      // INTEGRATION ISSUE: Not using exponential backoff
      await new Promise(resolve => setTimeout(resolve, 1000));

      // INTEGRATION ISSUE: Retrying on non-retryable errors
      if (i === retries - 1) {
        throw error;
      }
    }
  }
}

/**
 * Webhook handler - no signature verification
 * @param {object} payload - Webhook payload
 * @param {string} signature - Webhook signature
 */
function handleStripeWebhook(payload, signature) {
  // INTEGRATION ISSUE: Not verifying webhook signature
  // INTEGRATION ISSUE: Accepting untrusted payload

  const event = payload;

  // INTEGRATION ISSUE: Processing without validation
  if (event.type === 'payment_intent.succeeded') {
    processSuccessfulPayment(event.data.object);
  }
}

/**
 * Verify webhook signature - timing attack
 * @param {string} payload - Raw payload
 * @param {string} signature - Signature to verify
 * @param {string} secret - Webhook secret
 * @returns {boolean} Is valid
 */
function verifyWebhookSignature(payload, signature, secret) {
  // INTEGRATION ISSUE: Using === (timing attack vulnerable)
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return signature === expectedSignature;
}

/**
 * Fetch from multiple APIs - no timeout coordination
 * @param {string[]} urls - URLs to fetch
 * @returns {Promise<object[]>} Results
 */
async function fetchFromMultiple(urls) {
  // INTEGRATION ISSUE: No timeout for Promise.all
  // INTEGRATION ISSUE: One slow API blocks all
  const results = await Promise.all(
    urls.map(url => axios.get(url))
  );

  return results.map(r => r.data);
}

/**
 * API rate limiting - no backoff
 * @param {string} url - API URL
 * @param {object} options - Request options
 * @returns {Promise<object>} Response
 */
async function fetchWithRateLimit(url, options) {
  try {
    const response = await axios.get(url, options);
    return response.data;
  } catch (error) {
    // INTEGRATION ISSUE: Not respecting Retry-After header
    if (error.response?.status === 429) {
      // INTEGRATION ISSUE: Fixed wait instead of using Retry-After
      await new Promise(resolve => setTimeout(resolve, 60000));
      return fetchWithRateLimit(url, options);
    }
    throw error;
  }
}

/**
 * Circuit breaker - broken implementation
 */
class CircuitBreaker {
  constructor() {
    this.failures = 0;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    // INTEGRATION ISSUE: No failure threshold
    // INTEGRATION ISSUE: No timeout for OPEN state
  }

  async execute(fn) {
    if (this.state === 'OPEN') {
      // INTEGRATION ISSUE: Never transitions to HALF_OPEN
      throw new Error('Circuit is open');
    }

    try {
      const result = await fn();
      this.failures = 0;
      return result;
    } catch (error) {
      this.failures++;
      // INTEGRATION ISSUE: Opens after any failure
      this.state = 'OPEN';
      throw error;
    }
  }
}

/**
 * OAuth flow - state not validated
 * @param {string} code - OAuth code
 * @param {string} state - OAuth state
 */
async function handleOAuthCallback(code, state) {
  // INTEGRATION ISSUE: Not validating state parameter (CSRF)
  const tokenResponse = await axios.post('https://oauth.provider.com/token', {
    code,
    client_id: process.env.OAUTH_CLIENT_ID,
    client_secret: process.env.OAUTH_CLIENT_SECRET,
    redirect_uri: process.env.OAUTH_REDIRECT_URI,
    grant_type: 'authorization_code'
  });

  // INTEGRATION ISSUE: Not storing refresh token securely
  return tokenResponse.data;
}

/**
 * Refresh token - no rotation
 * @param {string} refreshToken - Refresh token
 */
async function refreshAccessToken(refreshToken) {
  // INTEGRATION ISSUE: Not rotating refresh tokens
  // INTEGRATION ISSUE: Not detecting token reuse
  const response = await axios.post('https://oauth.provider.com/token', {
    refresh_token: refreshToken,
    client_id: process.env.OAUTH_CLIENT_ID,
    client_secret: process.env.OAUTH_CLIENT_SECRET,
    grant_type: 'refresh_token'
  });

  return response.data;
}

/**
 * Slack notification - no queue
 * @param {string} message - Message to send
 */
async function sendSlackNotification(message) {
  // INTEGRATION ISSUE: Direct call without queue
  // INTEGRATION ISSUE: Can block user request
  await axios.post(SLACK_WEBHOOK_URL, {
    text: message
  });
}

/**
 * Bulk API calls - no batching
 * @param {object[]} items - Items to process
 */
async function processBulkItems(items) {
  // INTEGRATION ISSUE: Sequential API calls
  for (const item of items) {
    await callExternalApi('https://api.example.com/process', item);
  }
}

/**
 * API response caching - no invalidation
 * @param {string} endpoint - API endpoint
 * @returns {Promise<object>} Response
 */
const apiCache = {};

async function getCachedApiResponse(endpoint) {
  // INTEGRATION ISSUE: Cache never invalidates
  if (apiCache[endpoint]) {
    return apiCache[endpoint];
  }

  const response = await axios.get(endpoint);
  // INTEGRATION ISSUE: No TTL
  apiCache[endpoint] = response.data;

  return response.data;
}

/**
 * Handle API errors - losing context
 * @param {Error} error - API error
 */
function handleApiError(error) {
  // INTEGRATION ISSUE: Losing original error context
  if (error.response) {
    // INTEGRATION ISSUE: Not logging full response
    throw new Error('API Error');
  } else if (error.request) {
    throw new Error('No response');
  } else {
    throw new Error('Unknown error');
  }
}

/**
 * API versioning - no version specified
 * @param {string} endpoint - Endpoint path
 * @returns {Promise<object>} Response
 */
async function callApi(endpoint) {
  // INTEGRATION ISSUE: No API version in URL
  // INTEGRATION ISSUE: No version in headers
  const response = await axios.get(`https://api.example.com/${endpoint}`);

  return response.data;
}

/**
 * Pagination - not handling all pages
 * @param {string} endpoint - API endpoint
 * @returns {Promise<object[]>} All items
 */
async function fetchAllPages(endpoint) {
  const response = await axios.get(endpoint);

  // INTEGRATION ISSUE: Only fetching first page
  return response.data.items;

  // Should paginate through all pages
}

/**
 * File upload to S3 - no multipart
 * @param {string} key - S3 key
 * @param {Buffer} data - File data
 */
async function uploadToS3(key, data) {
  // INTEGRATION ISSUE: Not using multipart for large files
  // INTEGRATION ISSUE: No progress tracking
  const AWS = require('aws-sdk');
  const s3 = new AWS.S3();

  await s3.putObject({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: data
  }).promise();
}

/**
 * GraphQL query - no query complexity analysis
 * @param {string} query - GraphQL query
 * @returns {Promise<object>} Response
 */
async function graphqlQuery(query) {
  // INTEGRATION ISSUE: No query complexity limit
  // INTEGRATION ISSUE: No query depth limit
  const response = await axios.post('https://api.example.com/graphql', {
    query
  });

  return response.data;
}

/**
 * Health check - not comprehensive
 */
async function checkServiceHealth() {
  // INTEGRATION ISSUE: Only checking if service responds
  try {
    await axios.get('https://api.example.com/health');
    return { status: 'healthy' };
  } catch {
    // INTEGRATION ISSUE: Not distinguishing between error types
    return { status: 'unhealthy' };
  }
}

/**
 * API client - no request/response logging
 */
class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async get(path) {
    // INTEGRATION ISSUE: No request logging
    const response = await axios.get(`${this.baseUrl}${path}`);
    // INTEGRATION ISSUE: No response logging
    return response.data;
  }

  async post(path, data) {
    // INTEGRATION ISSUE: No request/response tracing
    const response = await axios.post(`${this.baseUrl}${path}`, data);
    return response.data;
  }
}

/**
 * Idempotent request - wrong implementation
 * @param {string} idempotencyKey - Idempotency key
 * @param {Function} fn - Function to execute
 */
const idempotencyCache = {};

async function idempotentRequest(idempotencyKey, fn) {
  // INTEGRATION ISSUE: In-memory cache - lost on restart
  // INTEGRATION ISSUE: No TTL on idempotency keys
  if (idempotencyCache[idempotencyKey]) {
    return idempotencyCache[idempotencyKey];
  }

  const result = await fn();
  idempotencyCache[idempotencyKey] = result;

  return result;
}

module.exports = {
  callExternalApi,
  sendEmail,
  processPayment,
  retryWithBackoff,
  handleStripeWebhook,
  verifyWebhookSignature,
  fetchFromMultiple,
  fetchWithRateLimit,
  CircuitBreaker,
  handleOAuthCallback,
  refreshAccessToken,
  sendSlackNotification,
  processBulkItems,
  getCachedApiResponse,
  handleApiError,
  callApi,
  fetchAllPages,
  uploadToS3,
  graphqlQuery,
  checkServiceHealth,
  ApiClient,
  idempotentRequest
};
