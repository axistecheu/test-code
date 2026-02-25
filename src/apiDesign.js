// API module with design issues

const express = require('express');
const app = express();

/**
 * GET endpoint - but modifies data (wrong method)
 */
app.get('/api/users/:id/delete', (req, res) => {
  // API ISSUE: GET should not modify data
  deleteUser(req.params.id);
  res.json({ deleted: true });
});

/**
 * Inconsistent response format
 */
app.get('/api/users', (req, res) => {
  const users = getUsers();
  // API ISSUE: Sometimes returns array, sometimes object
  if (users.length > 0) {
    res.json(users);
  } else {
    res.json({ message: 'No users found', code: 'EMPTY' });
  }
});

/**
 * Missing error responses
 */
app.get('/api/users/:id', (req, res) => {
  const user = getUser(req.params.id);
  // API ISSUE: No 404 for not found, returns null
  res.json(user); // Returns null with 200 status
});

/**
 * Wrong status codes
 */
app.post('/api/users', (req, res) => {
  const user = createUser(req.body);
  // API ISSUE: Should return 201 Created, not 200
  res.status(200).json(user);
});

/**
 * No pagination for list endpoints
 */
app.get('/api/posts', (req, res) => {
  // API ISSUE: Returns all posts without pagination
  const posts = getAllPosts(); // Could be millions
  res.json(posts);
});

/**
 * Inconsistent naming convention
 */
app.get('/api/get_user_data', (req, res) => {}); // snake_case
app.get('/api/user-profile', (req, res) => {});  // kebab-case
app.get('/api/userSettings', (req, res) => {});  // camelCase
app.get('/api/UserDetails', (req, res) => {});   // PascalCase

/**
 * No input validation
 */
app.post('/api/users', (req, res) => {
  // API ISSUE: No validation of request body
  const user = createUser(req.body);
  res.json(user);
});

/**
 * Synchronous operation in route
 */
app.get('/api/report', (req, res) => {
  // API ISSUE: Blocking synchronous operation
  const report = generateReportSync();
  res.json(report);
});

/**
 * No rate limiting
 */
app.post('/api/login', (req, res) => {
  // API ISSUE: No rate limiting on auth endpoint
  const token = authenticate(req.body);
  res.json({ token });
});

/**
 * Exposing internal errors
 */
app.get('/api/data', (req, res) => {
  try {
    const data = fetchData();
    res.json(data);
  } catch (error) {
    // API ISSUE: Exposing internal error details
    res.status(500).json({
      error: error.message,
      stack: error.stack,
      query: error.sql
    });
  }
});

/**
 * No content-type validation
 */
app.post('/api/upload', (req, res) => {
  // API ISSUE: Not validating content-type
  processUpload(req.body);
  res.json({ success: true });
});

/**
 * Breaking change - changed response structure
 */
app.get('/api/products', (req, res) => {
  const products = getProducts();
  // API ISSUE: Changed from { products: [] } to just []
  res.json(products);
});

/**
 * Missing CORS headers
 */
app.get('/api/public', (req, res) => {
  // API ISSUE: No CORS headers for public API
  res.json({ data: 'public' });
});

/**
 * No versioning
 */
app.get('/api/users', (req, res) => {
  // API ISSUE: No API version in URL
  res.json(getUsers());
});

/**
 * Inconsistent error format
 */
app.get('/api/items/:id', (req, res) => {
  if (!req.params.id) {
    res.status(400).json({ error: 'ID required' }); // Different format
  }
  const item = getItem(req.params.id);
  if (!item) {
    res.status(404).json({ message: 'Not found', status: 404 }); // Different format
  }
  res.json(item);
});

/**
 * No authentication documentation
 */
app.delete('/api/users/:id', (req, res) => {
  // API ISSUE: Requires auth but not documented
  if (!req.headers.authorization) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  deleteUser(req.params.id);
  res.json({ deleted: true });
});

/**
 * Accepting body in GET request
 */
app.get('/api/search', (req, res) => {
  // API ISSUE: GET should not have body
  const filters = req.body.filters;
  const results = search(filters);
  res.json(results);
});

/**
 * No caching headers
 */
app.get('/api/config', (req, res) => {
  // API ISSUE: Static config without cache headers
  const config = getConfig();
  res.json(config);
});

/**
 * Mixed pluralization
 */
app.get('/api/user', (req, res) => {});    // Singular
app.get('/api/users', (req, res) => {});   // Plural
app.post('/api/user/create', (req, res) => {}); // Singular + verb
app.get('/api/all-user', (req, res) => {}); // Singular with prefix

/**
 * No request timeout
 */
app.get('/api/process', (req, res) => {
  // API ISSUE: Long-running operation without timeout
  longRunningProcess().then(result => {
    res.json(result);
  });
});

/**
 * Inconsistent ID format
 */
app.get('/api/users/:id', (req, res) => {
  // Uses numeric ID
});
app.get('/api/posts/:postId', (req, res) => {
  // Uses string UUID
});
app.get('/api/comments/:comment_id', (req, res) => {
  // Uses snake_case param
});

/**
 * Over-fetching data
 */
app.get('/api/users/:id', (req, res) => {
  // API ISSUE: Returns all fields including sensitive ones
  const user = getUserWithAllFields(req.params.id);
  res.json({
    ...user,
    passwordHash: user.passwordHash,
    salt: user.salt,
    privateKey: user.privateKey
  });
});

/**
 * No HATEOAS links
 */
app.get('/api/orders', (req, res) => {
  // API ISSUE: No links to related resources
  const orders = getOrders();
  res.json(orders);
});

module.exports = app;
