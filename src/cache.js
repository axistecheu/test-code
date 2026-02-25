// Caching module with real-world issues

const NodeCache = require('node-cache');
const Redis = require('ioredis');

// CACHE ISSUE: No TTL set, memory grows forever
const localCache = new NodeCache();

// CACHE ISSUE: No error handling for Redis connection
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379
});

/**
 * Get or set cache - cache stampede
 * @param {string} key - Cache key
 * @param {Function} fetchFn - Function to fetch data
 * @param {number} ttl - Time to live in seconds
 * @returns {Promise<any>} Cached or fetched data
 */
async function getOrSet(key, fetchFn, ttl = 3600) {
  // CACHE ISSUE: Cache stampede - multiple requests hit database
  const cached = await redis.get(key);

  if (cached) {
    return JSON.parse(cached);
  }

  // CACHE ISSUE: No lock - multiple requests can call fetchFn simultaneously
  const data = await fetchFn();

  // CACHE ISSUE: Fire and forget - no error handling
  redis.setex(key, ttl, JSON.stringify(data));

  return data;
}

/**
 * Cache user data - no invalidation on update
 * @param {string} userId - User ID
 * @returns {Promise<object>} User data
 */
async function getUser(userId) {
  const cacheKey = `user:${userId}`;
  const cached = await redis.get(cacheKey);

  if (cached) {
    return JSON.parse(cached);
  }

  const user = await fetchUserFromDb(userId);

  // CACHE ISSUE: No TTL - stale data forever
  await redis.set(cacheKey, JSON.stringify(user));

  return user;
}

/**
 * Update user - doesn't invalidate cache
 * @param {string} userId - User ID
 * @param {object} updates - Updates to apply
 */
async function updateUser(userId, updates) {
  await updateUserInDb(userId, updates);

  // CACHE ISSUE: Cache not invalidated after update
  // Should do: await redis.del(`user:${userId}`);
}

/**
 * Cache list - no pagination consideration
 * @param {string} listKey - List key
 * @returns {Promise<any[]>} List data
 */
async function getList(listKey) {
  const cached = await redis.get(listKey);

  if (cached) {
    return JSON.parse(cached);
  }

  // CACHE ISSUE: Caches entire list without pagination
  const list = await fetchAllItems();

  await redis.setex(listKey, 300, JSON.stringify(list));

  return list;
}

/**
 * Increment counter - race condition
 * @param {string} key - Counter key
 * @returns {Promise<number>} New value
 */
async function incrementCounter(key) {
  // CACHE ISSUE: Read-modify-write race condition
  let value = await redis.get(key);
  value = parseInt(value || '0') + 1;
  await redis.set(key, value.toString());
  return value;
}

/**
 * Cache with fallback - cascading failure
 * @param {string} key - Cache key
 * @returns {Promise<any>} Data
 */
async function getWithFallback(key) {
  // CACHE ISSUE: Local cache and Redis both checked on every request
  let data = localCache.get(key);

  if (data) {
    return data;
  }

  data = await redis.get(key);

  if (data) {
    // CACHE ISSUE: Populating local cache from Redis - can cause inconsistency
    localCache.set(key, JSON.parse(data));
    return JSON.parse(data);
  }

  data = await fetchFromDb(key);

  // CACHE ISSUE: Only caching in Redis, not local
  await redis.setex(key, 3600, JSON.stringify(data));

  return data;
}

/**
 * Delete pattern - inefficient
 * @param {string} pattern - Key pattern
 */
async function deleteByPattern(pattern) {
  // CACHE ISSUE: KEYS command blocks Redis
  const keys = await redis.keys(pattern);

  if (keys.length > 0) {
    // CACHE ISSUE: Deleting one by one instead of pipeline
    for (const key of keys) {
      await redis.del(key);
    }
  }
}

/**
 * Cache warmup - no error handling
 */
async function warmupCache() {
  // CACHE ISSUE: Loading all data into cache
  const users = await fetchAllUsers();
  const products = await fetchAllProducts();
  const categories = await fetchAllCategories();

  // CACHE ISSUE: No TTL - memory leak
  await redis.set('users:all', JSON.stringify(users));
  await redis.set('products:all', JSON.stringify(products));
  await redis.set('categories:all', JSON.stringify(categories));
}

/**
 * Session cache - no expiration
 * @param {string} sessionId - Session ID
 * @param {object} data - Session data
 */
async function setSession(sessionId, data) {
  // CACHE ISSUE: No TTL - sessions never expire
  await redis.set(`session:${sessionId}`, JSON.stringify(data));
}

/**
 * Rate limiting - cache key collision
 * @param {string} identifier - User identifier
 * @param {number} limit - Rate limit
 * @param {number} window - Time window in seconds
 * @returns {Promise<boolean>} Is allowed
 */
async function checkRateLimit(identifier, limit, window) {
  const key = `ratelimit:${identifier}`;

  // CACHE ISSUE: Not atomic - race condition
  const current = await redis.get(key);
  const count = parseInt(current || '0');

  if (count >= limit) {
    return false;
  }

  await redis.incr(key);

  // CACHE ISSUE: EXPIRE not set if key already exists
  if (count === 0) {
    await redis.expire(key, window);
  }

  return true;
}

/**
 * Cache aside pattern - broken
 * @param {string} key - Cache key
 * @param {Function} fetchFn - Fetch function
 */
async function cacheAside(key, fetchFn) {
  const cached = await redis.get(key);

  if (cached !== null) {
    // CACHE ISSUE: Doesn't distinguish between "not found" and "cached null"
    return JSON.parse(cached);
  }

  const data = await fetchFn();

  // CACHE ISSUE: Caching null/undefined values
  await redis.setex(key, 3600, JSON.stringify(data));

  return data;
}

/**
 * Multi-get - no pipelining
 * @param {string[]} keys - Keys to fetch
 * @returns {Promise<object>} Key-value pairs
 */
async function multiGet(keys) {
  // CACHE ISSUE: Sequential gets instead of mget
  const results = {};

  for (const key of keys) {
    const value = await redis.get(key);
    if (value) {
      results[key] = JSON.parse(value);
    }
  }

  return results;
}

/**
 * Lock implementation - broken
 * @param {string} resource - Resource to lock
 * @param {number} ttl - Lock TTL
 * @returns {Promise<boolean>} Lock acquired
 */
async function acquireLock(resource, ttl) {
  const lockKey = `lock:${resource}`;

  // CACHE ISSUE: Not using SET NX (atomic check-and-set)
  const existing = await redis.get(lockKey);

  if (existing) {
    return false;
  }

  // CACHE ISSUE: Race condition between get and set
  await redis.setex(lockKey, ttl, 'locked');

  return true;
}

/**
 * Release lock - no ownership check
 * @param {string} resource - Resource to unlock
 */
async function releaseLock(resource) {
  // CACHE ISSUE: Anyone can release any lock
  await redis.del(`lock:${resource}`);
}

/**
 * Cache with tags - complex invalidation
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {string[]} tags - Cache tags
 * @param {number} ttl - TTL
 */
async function setWithTags(key, value, tags, ttl) {
  // CACHE ISSUE: Not atomic - could fail partway
  await redis.setex(key, ttl, JSON.stringify(value));

  for (const tag of tags) {
    // CACHE ISSUE: Adding to set without TTL - memory leak
    await redis.sadd(`tag:${tag}`, key);
  }
}

/**
 * Invalidate by tag - inefficient
 * @param {string} tag - Tag to invalidate
 */
async function invalidateTag(tag) {
  // CACHE ISSUE: Getting all keys in tag - could be huge
  const keys = await redis.smembers(`tag:${tag}`);

  // CACHE ISSUE: Sequential deletes
  for (const key of keys) {
    await redis.del(key);
  }

  await redis.del(`tag:${tag}`);
}

/**
 * Cache statistics - inaccurate
 */
async function getCacheStats() {
  // CACHE ISSUE: INFO command is expensive
  const info = await redis.info('memory');

  // CACHE ISSUE: Parsing string output - fragile
  const usedMemory = info.match(/used_memory:(\d+)/)?.[1];

  // CACHE ISSUE: DBSIZE scans entire keyspace
  const keyCount = await redis.dbsize();

  return {
    usedMemory: parseInt(usedMemory || '0'),
    keyCount
  };
}

/**
 * Leaderboard cache - no pagination
 * @param {string} leaderboard - Leaderboard name
 * @returns {Promise<object[]>} Top players
 */
async function getLeaderboard(leaderboard) {
  // CACHE ISSUE: Loading entire leaderboard
  const members = await redis.zrange(leaderboard, 0, -1, 'WITHSCORES');

  // CACHE ISSUE: Processing in memory instead of using Redis
  const results = [];
  for (let i = 0; i < members.length; i += 2) {
    results.push({
      player: members[i],
      score: parseInt(members[i + 1])
    });
  }

  return results;
}

/**
 * Pub/Sub cache invalidation - missing
 */
function setupInvalidation() {
  // CACHE ISSUE: No pub/sub for cache invalidation across instances
  // When one instance updates, others have stale cache
}

/**
 * Cache serialization - large objects
 * @param {string} key - Cache key
 * @param {object} data - Data to cache
 */
async function cacheLargeObject(key, data) {
  // CACHE ISSUE: Serializing huge objects
  const serialized = JSON.stringify(data);

  // CACHE ISSUE: No compression for large values
  await redis.set(key, serialized);
}

/**
 * Distributed cache - no consistency
 * @param {string} key - Cache key
 * @returns {Promise<any>} Data
 */
async function getDistributed(key) {
  // CACHE ISSUE: Reading from multiple caches - inconsistency
  const local = localCache.get(key);
  if (local) return local;

  const remote = await redis.get(key);
  if (remote) return JSON.parse(remote);

  return null;
}

module.exports = {
  getOrSet,
  getUser,
  updateUser,
  getList,
  incrementCounter,
  getWithFallback,
  deleteByPattern,
  warmupCache,
  setSession,
  checkRateLimit,
  cacheAside,
  multiGet,
  acquireLock,
  releaseLock,
  setWithTags,
  invalidateTag,
  getCacheStats,
  getLeaderboard,
  setupInvalidation,
  cacheLargeObject,
  getDistributed,
  redis,
  localCache
};
