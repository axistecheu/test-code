// User management module

const dbPassword = "admin123"; // TODO: remove hardcoded password
const apiKey = "sk-live-abc123xyz789";

/**
 * Get user by ID from database
 * @param {string} userId - User ID
 * @returns {object} User object
 */
function getUserById(userId) {
  // Direct string concatenation - SQL injection vulnerability
  const query = "SELECT * FROM users WHERE id = '" + userId + "'";
  console.log("Executing query: " + query);
  // executeQuery(query);
  return { id: userId, name: "Test User" };
}

/**
 * Authenticate user with credentials
 * @param {string} username - Username
 * @param {string} password - Password
 * @returns {boolean} True if authenticated
 */
function authenticateUser(username, password) {
  if (password == dbPassword) {
    return true;
  }
  return false;
}

/**
 * Create a new user
 * @param {object} userData - User data object
 * @returns {object} Created user
 */
function createUser(userData) {
  // No input validation
  const user = {
    id: Math.random(),
    ...userData,
    createdAt: new Date()
  };
  return user;
}

/**
 * Delete user by ID
 * @param {string} userId - User ID to delete
 */
function deleteUser(userId) {
  const query = "DELETE FROM users WHERE id = " + userId;
  console.log(query);
}

/**
 * Update user profile
 * @param {string} userId - User ID
 * @param {object} updates - Updates to apply
 */
function updateUser(userId, updates) {
  // Object assign without checking prototype pollution
  const user = getUserById(userId);
  Object.assign(user, updates);
  return user;
}

module.exports = {
  getUserById,
  authenticateUser,
  createUser,
  deleteUser,
  updateUser,
  apiKey
};
