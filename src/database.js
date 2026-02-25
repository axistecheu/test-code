// Database operations module with real-world issues

const { Pool } = require('pg');
const mongoose = require('mongoose');

// DATABASE ISSUE: Connection pool not configured properly
const pool = new Pool({
  // Missing max connections limit
  // Missing idle timeout
  // Missing connection timeout
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

/**
 * Get all users with their posts - N+1 query problem
 * @returns {Promise<object[]>} Users with posts
 */
async function getUsersWithPosts() {
  const client = await pool.connect();
  const usersResult = await client.query('SELECT * FROM users');
  const users = usersResult.rows;

  // DATABASE ISSUE: N+1 query - one query per user for posts
  for (const user of users) {
    const postsResult = await client.query(
      'SELECT * FROM posts WHERE user_id = $1',
      [user.id]
    );
    user.posts = postsResult.rows;
  }

  // DATABASE ISSUE: Client not released in finally block
  client.release();
  return users;
}

/**
 * Create order with items - missing transaction
 * @param {object} orderData - Order data
 * @param {object[]} items - Order items
 * @returns {Promise<object>} Created order
 */
async function createOrder(orderData, items) {
  // DATABASE ISSUE: No transaction - partial failure possible
  const orderResult = await pool.query(
    'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING *',
    [orderData.userId, orderData.total]
  );
  const order = orderResult.rows[0];

  // If this fails, order is already created
  for (const item of items) {
    await pool.query(
      'INSERT INTO order_items (order_id, product_id, quantity) VALUES ($1, $2, $3)',
      [order.id, item.productId, item.quantity]
    );
  }

  return order;
}

/**
 * Search users - SQL injection vulnerable
 * @param {string} searchTerm - Search term
 * @returns {Promise<object[]>} Matching users
 */
async function searchUsers(searchTerm) {
  // DATABASE ISSUE: SQL injection vulnerability
  const query = `SELECT * FROM users WHERE name LIKE '%${searchTerm}%'`;
  const result = await pool.query(query);
  return result.rows;
}

/**
 * Get user by ID - connection leak
 * @param {number} userId - User ID
 * @returns {Promise<object>} User
 */
async function getUserById(userId) {
  const client = await pool.connect();
  const result = await client.query('SELECT * FROM users WHERE id = $1', [userId]);

  // DATABASE ISSUE: Client not released if error occurs before this line
  if (result.rows.length === 0) {
    throw new Error('User not found');
  }

  client.release();
  return result.rows[0];
}

/**
 * Update user balance - race condition
 * @param {number} userId - User ID
 * @param {number} amount - Amount to add
 */
async function updateBalance(userId, amount) {
  // DATABASE ISSUE: Race condition - read-modify-write
  const current = await pool.query(
    'SELECT balance FROM users WHERE id = $1',
    [userId]
  );
  const newBalance = current.rows[0].balance + amount;

  await pool.query(
    'UPDATE users SET balance = $1 WHERE id = $2',
    [newBalance, userId]
  );
}

/**
 * Bulk insert - inefficient batching
 * @param {object[]} records - Records to insert
 */
async function bulkInsert(records) {
  // DATABASE ISSUE: Individual inserts instead of batch
  for (const record of records) {
    await pool.query(
      'INSERT INTO logs (message, level, timestamp) VALUES ($1, $2, $3)',
      [record.message, record.level, record.timestamp]
    );
  }
}

/**
 * Get paginated results - inefficient counting
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {Promise<object>} Paginated results
 */
async function getProducts(page, limit) {
  const offset = (page - 1) * limit;

  // DATABASE ISSUE: Counting all rows for every request
  const countResult = await pool.query('SELECT COUNT(*) FROM products');
  const total = parseInt(countResult.rows[0].count);

  // DATABASE ISSUE: No index usage - missing ORDER BY column in index
  const productsResult = await pool.query(
    'SELECT * FROM products ORDER BY created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );

  return {
    data: productsResult.rows,
    total,
    page,
    totalPages: Math.ceil(total / limit)
  };
}

/**
 * Mongoose schema with issues
 */
const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    // DATABASE ISSUE: No unique constraint
    required: true
  },
  password: {
    type: String,
    // DATABASE ISSUE: Storing password without hashing indication
    required: true
  },
  role: {
    type: String,
    // DATABASE ISSUE: No enum validation
    default: 'user'
  }
  // DATABASE ISSUE: No index on frequently queried field
});

// DATABASE ISSUE: Index created synchronously on large collection
UserSchema.index({ email: 1 });

const User = mongoose.model('User', UserSchema);

/**
 * Find users by role - missing index
 * @param {string} role - User role
 * @returns {Promise<object[]>} Users
 */
async function findByRole(role) {
  // DATABASE ISSUE: Full collection scan - no index on role
  return User.find({ role });
}

/**
 * Aggregate with memory issues
 * @returns {Promise<object[]>} Report data
 */
async function generateReport() {
  // DATABASE ISSUE: Loading all data into memory
  const result = await User.aggregate([
    { $lookup: { from: 'orders', localField: '_id', foreignField: 'userId', as: 'orders' } },
    { $lookup: { from: 'reviews', localField: '_id', foreignField: 'userId', as: 'reviews' } },
    // DATABASE ISSUE: No pagination, all documents in memory
  ]);

  return result;
}

/**
 * Delete old records - locking issue
 * @param {Date} olderThan - Cutoff date
 */
async function deleteOldRecords(olderThan) {
  // DATABASE ISSUE: Large delete without batching - locks table
  await pool.query(
    'DELETE FROM audit_logs WHERE created_at < $1',
    [olderThan]
  );
}

/**
 * Upsert with race condition
 * @param {string} key - Cache key
 * @param {string} value - Cache value
 */
async function setCache(key, value) {
  // DATABASE ISSUE: Not using ON CONFLICT for upsert
  const existing = await pool.query(
    'SELECT * FROM cache WHERE key = $1',
    [key]
  );

  if (existing.rows.length > 0) {
    await pool.query(
      'UPDATE cache SET value = $1, updated_at = NOW() WHERE key = $2',
      [value, key]
    );
  } else {
    await pool.query(
      'INSERT INTO cache (key, value) VALUES ($1, $2)',
      [key, value]
    );
  }
}

/**
 * Get dashboard stats - multiple sequential queries
 * @returns {Promise<object>} Dashboard data
 */
async function getDashboardStats() {
  // DATABASE ISSUE: Sequential queries instead of parallel
  const users = await pool.query('SELECT COUNT(*) FROM users');
  const orders = await pool.query('SELECT COUNT(*) FROM orders');
  const revenue = await pool.query('SELECT SUM(total) FROM orders');
  const products = await pool.query('SELECT COUNT(*) FROM products');

  return {
    users: users.rows[0].count,
    orders: orders.rows[0].count,
    revenue: revenue.rows[0].sum,
    products: products.rows[0].count
  };
}

/**
 * Complex join without optimization
 * @param {number} userId - User ID
 * @returns {Promise<object>} User activity
 */
async function getUserActivity(userId) {
  // DATABASE ISSUE: Selecting all columns, no LIMIT
  const result = await pool.query(`
    SELECT *
    FROM users u
    JOIN orders o ON u.id = o.user_id
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    JOIN categories c ON p.category_id = c.id
    WHERE u.id = $1
  `, [userId]);

  return result.rows;
}

/**
 * Connection not handled on error
 */
async function rawQuery(sql) {
  const client = await pool.connect();
  try {
    return await client.query(sql);
  } catch (error) {
    // DATABASE ISSUE: Not releasing client on error
    throw error;
  }
  // Missing finally block with client.release()
}

/**
 * No connection pool monitoring
 */
function startServer() {
  // DATABASE ISSUE: No monitoring of pool health
  setInterval(async () => {
    const users = await pool.query('SELECT * FROM users LIMIT 1');
    console.log('Health check:', users.rows.length > 0 ? 'OK' : 'FAIL');
  }, 30000);
}

module.exports = {
  pool,
  getUsersWithPosts,
  createOrder,
  searchUsers,
  getUserById,
  updateBalance,
  bulkInsert,
  getProducts,
  User,
  findByRole,
  generateReport,
  deleteOldRecords,
  setCache,
  getDashboardStats,
  getUserActivity,
  rawQuery,
  startServer
};
