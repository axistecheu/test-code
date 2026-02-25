// Async operations module with concurrency issues

/**
 * Race condition - shared mutable state
 */
let sharedCounter = 0;

async function incrementCounter() {
  // RACE CONDITION: Multiple calls can read same value
  const current = sharedCounter;
  await new Promise(resolve => setTimeout(resolve, 10)); // Simulate async
  sharedCounter = current + 1;
  return sharedCounter;
}

/**
 * Promise without return - unhandled promise
 * @param {string} id - User ID
 */
async function fetchUser(id) {
  // ASYNC ISSUE: Promise not returned, caller can't await
  fetch(`/api/users/${id}`)
    .then(res => res.json())
    .then(data => {
      console.log('User:', data);
    });
  // Missing return statement
}

/**
 * Parallel execution but sequential code
 * @param {string[]} urls - URLs to fetch
 * @returns {Promise<any[]>} Results
 */
async function fetchAllUrls(urls) {
  // ASYNC ISSUE: Running sequentially instead of parallel
  const results = [];
  for (const url of urls) {
    const response = await fetch(url);
    results.push(await response.json());
  }
  return results;
}

/**
 * Missing error handling in async
 * @param {string} url - URL to fetch
 * @returns {Promise<any>} Data
 */
async function getData(url) {
  const response = await fetch(url);
  // ASYNC ISSUE: No error handling for non-200 status
  return response.json();
}

/**
 * Callback not handling errors
 * @param {string} path - File path
 * @param {Function} callback - Callback function
 */
function readFileCallback(path, callback) {
  const fs = require('fs');
  // ASYNC ISSUE: Error not passed to callback properly
  fs.readFile(path, 'utf8', (err, data) => {
    if (err) throw err; // Throwing in callback is bad
    callback(data);
  });
}

/**
 * Deadlock potential with multiple locks
 */
const locks = {
  resourceA: false,
  resourceB: false
};

async function acquireBoth() {
  // DEADLOCK: If two processes call this differently
  while (locks.resourceA) {
    await new Promise(r => setTimeout(r, 10));
  }
  locks.resourceA = true;

  while (locks.resourceB) {
    await new Promise(r => setTimeout(r, 10));
  }
  locks.resourceB = true;
}

async function releaseBoth() {
  locks.resourceA = false;
  locks.resourceB = false;
}

/**
 * Promise.all without error handling
 * @param {Promise[]} promises - Promises to await
 * @returns {Promise<any[]>} Results
 */
async function waitForAll(promises) {
  // ASYNC ISSUE: One rejection fails all, no error handling
  return Promise.all(promises);
}

/**
 * Unhandled promise rejection
 */
function setupTimeout() {
  // ASYNC ISSUE: Promise rejection not handled
  new Promise((resolve, reject) => {
    setTimeout(() => {
      reject(new Error('Timeout error'));
    }, 1000);
  });
}

/**
 * Async function returning promise in callback
 * @param {any[]} items - Items to process
 * @param {Function} callback - Callback
 */
function processItems(items, callback) {
  // ASYNC ISSUE: forEach doesn't wait for async
  items.forEach(async (item) => {
    await processItem(item);
    callback(item);
  });
}

/**
 * Mixed async/await and .then()
 * @param {string} url - URL to fetch
 * @returns {Promise<any>} Data
 */
async function fetchDataMixed(url) {
  // ASYNC ISSUE: Mixing patterns incorrectly
  const response = await fetch(url);
  return response.json().then(data => {
    console.log('Data:', data);
    // Missing return here
  });
}

/**
 * Event emitter memory leak with async
 */
const EventEmitter = require('events');
const emitter = new EventEmitter();

async function setupListeners() {
  // ASYNC ISSUE: Adding listeners in async without cleanup
  emitter.on('data', async (data) => {
    await processData(data);
  });
}

/**
 * Zalgo - releasing Zalgo (sync/async inconsistency)
 * @param {any} value - Value
 * @param {Function} callback - Callback
 */
function getValue(value, callback) {
  // ASYNC ISSUE: Sometimes sync, sometimes async
  if (value === null) {
    callback(null, 'default'); // Sync
  } else {
    setImmediate(() => callback(null, value)); // Async
  }
}

/**
 * Promise constructor antipattern
 * @param {string} url - URL to fetch
 * @returns {Promise<any>} Data
 */
function fetchWithAntipattern(url) {
  // ASYNC ISSUE: Promise constructor wrapper around promise
  return new Promise((resolve, reject) => {
    fetch(url)
      .then(res => res.json())
      .then(data => resolve(data))
      .catch(err => reject(err));
  });
}

/**
 * Not awaiting in try/catch
 * @param {string} url - URL
 */
async function fetchAndProcess(url) {
  try {
    // ASYNC ISSUE: Missing await
    const data = fetch(url).then(r => r.json());
    console.log(data); // Logs Promise, not data
  } catch (error) {
    console.error(error);
  }
}

/**
 * Mutable shared state in async
 */
const sharedState = {
  users: [],
  lastUpdate: null
};

async function updateUser(userId, data) {
  // ASYNC ISSUE: Mutation without lock
  const user = sharedState.users.find(u => u.id === userId);
  if (user) {
    await validateData(data);
    Object.assign(user, data); // Race condition
    sharedState.lastUpdate = new Date();
  }
}

/**
 * setTimeout in async without proper cleanup
 * @param {number} ms - Milliseconds
 * @returns {Promise<void>}
 */
function delay(ms) {
  // ASYNC ISSUE: Timeout never cleared if promise cancelled
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

/**
 * Sequential awaits that should be parallel
 * @param {string} userId - User ID
 * @returns {Promise<object>} User data
 */
async function getUserDashboard(userId) {
  // ASYNC ISSUE: These could run in parallel
  const user = await fetchUser(userId);
  const posts = await fetchPosts(userId);
  const settings = await fetchSettings(userId);
  const notifications = await fetchNotifications(userId);

  return { user, posts, settings, notifications };
}

/**
 * Callback based API used incorrectly with async
 * @param {string} path - File path
 * @returns {Promise<string>} File contents
 */
async function readFileAsync(path) {
  const fs = require('fs');
  // ASYNC ISSUE: Not promisified properly
  let data;
  fs.readFile(path, 'utf8', (err, content) => {
    if (err) throw err;
    data = content;
  });
  return data; // Returns undefined due to async
}

/**
 * Promise.race with never-resolving promise
 * @param {Promise} promise - Promise to race
 * @param {number} timeout - Timeout in ms
 * @returns {Promise<any>} Result
 */
function withTimeout(promise, timeout) {
  // ASYNC ISSUE: Timeout promise never rejects
  const timeoutPromise = new Promise(resolve => {
    setTimeout(() => resolve(null), timeout);
  });
  return Promise.race([promise, timeoutPromise]);
}

module.exports = {
  incrementCounter,
  fetchUser,
  fetchAllUrls,
  getData,
  readFileCallback,
  acquireBoth,
  releaseBoth,
  waitForAll,
  setupTimeout,
  processItems,
  fetchDataMixed,
  setupListeners,
  getValue,
  fetchWithAntipattern,
  fetchAndProcess,
  updateUser,
  delay,
  getUserDashboard,
  readFileAsync,
  withTimeout,
  sharedState
};
