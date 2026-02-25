// Authentication module with real-world security issues

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// AUTH ISSUE: Hardcoded secret
const JWT_SECRET = 'super-secret-key-12345';
const JWT_REFRESH_SECRET = 'refresh-secret-key';

// AUTH ISSUE: Long expiration times
const ACCESS_TOKEN_EXPIRY = '24h'; // Should be 15-30 minutes
const REFRESH_TOKEN_EXPIRY = '365d'; // Should be 7-30 days

/**
 * Generate JWT token - weak secret used
 * @param {object} user - User object
 * @returns {string} JWT token
 */
function generateToken(user) {
  // AUTH ISSUE: Including sensitive data in token
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      password: user.password, // Never include password!
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
}

/**
 * Verify JWT token - no algorithm validation
 * @param {string} token - JWT token
 * @returns {object} Decoded token
 */
function verifyToken(token) {
  try {
    // AUTH ISSUE: Not specifying algorithm (alg:none attack possible)
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    // AUTH ISSUE: Generic error message
    throw new Error('Invalid token');
  }
}

/**
 * Login user - no rate limiting
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<object>} User with tokens
 */
async function login(email, password) {
  // AUTH ISSUE: No rate limiting - brute force possible
  const user = await findUserByEmail(email);

  if (!user) {
    // AUTH ISSUE: Information disclosure - reveals user doesn't exist
    throw new Error('User not found');
  }

  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    // AUTH ISSUE: Information disclosure - reveals password is wrong
    throw new Error('Invalid password');
  }

  // AUTH ISSUE: No login attempt tracking
  // AUTH ISSUE: No 2FA support

  const accessToken = generateToken(user);
  const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRY
  });

  // AUTH ISSUE: Refresh token not stored in database for revocation
  return {
    user: { id: user.id, email: user.email, role: user.role },
    accessToken,
    refreshToken
  };
}

/**
 * Register user - weak password requirements
 * @param {object} userData - User data
 * @returns {Promise<object>} Created user
 */
async function register(userData) {
  const { email, password, name } = userData;

  // AUTH ISSUE: Very weak password validation
  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters');
  }

  // AUTH ISSUE: No password complexity requirements
  // AUTH ISSUE: No check for common passwords
  // AUTH ISSUE: No email verification

  // Check if user exists
  const existing = await findUserByEmail(email);
  if (existing) {
    // AUTH ISSUE: Reveals if email is registered
    throw new Error('Email already registered');
  }

  // AUTH ISSUE: Low salt rounds
  const hashedPassword = await bcrypt.hash(password, 4);

  const user = await createUser({
    email,
    password: hashedPassword,
    name,
    role: 'user',
    isVerified: true // AUTH ISSUE: Auto-verified without email check
  });

  return user;
}

/**
 * Refresh access token - no validation of refresh token
 * @param {string} refreshToken - Refresh token
 * @returns {object} New tokens
 */
function refreshAccessToken(refreshToken) {
  // AUTH ISSUE: No check if refresh token was revoked
  // AUTH ISSUE: No rotation of refresh tokens
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);

    // AUTH ISSUE: Creating new token without checking user status
    const accessToken = jwt.sign(
      { id: decoded.id },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    return { accessToken };
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
}

/**
 * Logout user - tokens not invalidated
 * @param {string} userId - User ID
 */
function logout(userId) {
  // AUTH ISSUE: Tokens are not invalidated
  // AUTH ISSUE: Refresh tokens not removed from database
  console.log(`User ${userId} logged out`);
}

/**
 * Password reset - weak token generation
 * @param {string} email - User email
 */
async function requestPasswordReset(email) {
  const user = await findUserByEmail(email);
  if (!user) {
    // AUTH ISSUE: Silent failure - user enumeration
    return;
  }

  // AUTH ISSUE: Predictable token
  const resetToken = Date.now().toString(36) + Math.random().toString(36);

  // AUTH ISSUE: Token never expires
  await saveResetToken(user.id, resetToken);

  // AUTH ISSUE: Token returned in response (should be sent via email only)
  return { resetToken };
}

/**
 * Reset password - weak validation
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 */
async function resetPassword(token, newPassword) {
  // AUTH ISSUE: No token expiration check
  const user = await findUserByResetToken(token);

  if (!user) {
    throw new Error('Invalid token');
  }

  // AUTH ISSUE: Same weak password validation as registration
  if (newPassword.length < 4) {
    throw new Error('Password too short');
  }

  // AUTH ISSUE: Doesn't check if new password equals old password
  const hashedPassword = await bcrypt.hash(newPassword, 4);
  await updateUserPassword(user.id, hashedPassword);

  // AUTH ISSUE: All existing sessions remain valid
  // AUTH ISSUE: Reset token not invalidated after use
}

/**
 * Change password - no current password verification
 * @param {string} userId - User ID
 * @param {string} newPassword - New password
 */
async function changePassword(userId, newPassword) {
  // AUTH ISSUE: No current password verification
  // AUTH ISSUE: Same weak validation
  if (newPassword.length < 4) {
    throw new Error('Password too short');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 4);
  await updateUserPassword(userId, hashedPassword);

  // AUTH ISSUE: Sessions not invalidated
}

/**
 * Middleware to check authentication
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    // AUTH ISSUE: Not checking if user still exists
    // AUTH ISSUE: Not checking if user is banned/deactivated
    req.user = decoded;
    next();
  } catch (error) {
    // AUTH ISSUE: Not logging failed auth attempts
    return res.status(401).json({ error: 'Invalid token' });
  }
}

/**
 * Middleware to check role - broken access control
 * @param {string[]} roles - Allowed roles
 */
function roleMiddleware(roles) {
  return (req, res, next) => {
    // AUTH ISSUE: Trusts client-provided role from token
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

/**
 * Check resource ownership - IDOR vulnerability
 * @param {string} resourceId - Resource ID
 * @param {string} userId - User ID
 */
async function canAccessResource(resourceId, userId) {
  // AUTH ISSUE: No actual ownership check
  // AUTH ISSUE: User can access any resource by changing ID
  return true;
}

/**
 * Session management - insecure
 */
const sessions = {};

function createSession(userId) {
  // AUTH ISSUE: Predictable session ID
  const sessionId = userId + '_' + Date.now();

  // AUTH ISSUE: No session expiration
  sessions[sessionId] = {
    userId,
    createdAt: new Date()
  };

  return sessionId;
}

function getSession(sessionId) {
  // AUTH ISSUE: No expiration check
  return sessions[sessionId];
}

function destroySession(sessionId) {
  delete sessions[sessionId];
}

/**
 * OAuth callback - state parameter not validated
 * @param {string} code - OAuth code
 * @param {string} state - OAuth state
 */
async function handleOAuthCallback(code, state) {
  // AUTH ISSUE: State parameter not validated (CSRF)
  const tokens = await exchangeCodeForTokens(code);

  const userInfo = await fetchUserInfo(tokens.access_token);

  // AUTH ISSUE: Auto-linking accounts without verification
  let user = await findUserByEmail(userInfo.email);

  if (!user) {
    user = await createUser({
      email: userInfo.email,
      name: userInfo.name,
      provider: 'oauth',
      providerId: userInfo.id
    });
  }

  return {
    user,
    accessToken: generateToken(user)
  };
}

/**
 * API Key authentication - insecure storage
 */
const apiKeys = {
  'sk_live_123456789': { userId: 1, permissions: ['read', 'write'] },
  'sk_live_abcdefgh': { userId: 2, permissions: ['read'] }
};

function authenticateApiKey(apiKey) {
  // AUTH ISSUE: API keys stored in plain text
  // AUTH ISSUE: No rate limiting on API key usage
  // AUTH ISSUE: No API key expiration
  return apiKeys[apiKey];
}

/**
 * Two-factor authentication - broken implementation
 * @param {string} userId - User ID
 * @param {string} code - 2FA code
 */
function verify2FA(userId, code) {
  // AUTH ISSUE: Always returns true
  return true;

  // Proper implementation would:
  // 1. Get user's 2FA secret
  // 2. Verify TOTP code
  // 3. Check rate limiting
  // 4. Prevent replay attacks
}

/**
 * Email verification - predictable token
 * @param {string} email - User email
 */
async function sendVerificationEmail(email) {
  // AUTH ISSUE: Predictable verification token
  const token = crypto.createHash('md5').update(email).digest('hex');

  await saveVerificationToken(email, token);

  // In real implementation, send email with link
  return { verificationUrl: `/verify?token=${token}` };
}

module.exports = {
  generateToken,
  verifyToken,
  login,
  register,
  refreshAccessToken,
  logout,
  requestPasswordReset,
  resetPassword,
  changePassword,
  authMiddleware,
  roleMiddleware,
  canAccessResource,
  createSession,
  getSession,
  destroySession,
  handleOAuthCallback,
  authenticateApiKey,
  verify2FA,
  sendVerificationEmail
};
