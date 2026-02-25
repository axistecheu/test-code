// Event emitter module with memory leak issues

const EventEmitter = require('events');

// Global storage that grows unbounded
const eventHistory = [];
const callbackRegistry = {};

/**
 * Custom event emitter with memory leak issues
 */
class LeakEmitter extends EventEmitter {
  constructor() {
    super();
    this.listeners = [];
  }

  /**
   * Subscribe to all events - memory leak: never removes listeners
   * @param {Function} callback - Callback function
   */
  subscribeToAll(callback) {
    // Memory leak: listeners are added but never removed
    this.listeners.push(callback);
    this.on('data', callback);
    this.on('error', callback);
    this.on('success', callback);
  }

  /**
   * Store event in history - memory leak: unbounded array growth
   * @param {string} eventName - Event name
   * @param {any} data - Event data
   */
  recordEvent(eventName, data) {
    // Memory leak: array grows indefinitely
    eventHistory.push({
      name: eventName,
      data: data,
      timestamp: Date.now(),
      // Deep copy that holds references
      snapshot: JSON.parse(JSON.stringify(data))
    });
  }

  /**
   * Get event history - can cause memory issues with large history
   * @returns {object[]} Event history
   */
  getHistory() {
    return eventHistory;
  }
}

/**
 * Process items recursively - potential stack overflow
 * @param {any[]} items - Items to process
 * @param {number} index - Current index
 * @returns {any[]} Processed items
 */
function processRecursive(items, index = 0) {
  // Stack overflow: no base case for empty array
  if (items[index]) {
    items[index] = items[index] * 2;
    return processRecursive(items, index + 1);
  }
  return items;
}

/**
 * Create interval that never clears - memory leak
 * @param {Function} callback - Callback to execute
 * @param {number} interval - Interval in ms
 */
function createPolling(callback, interval) {
  // Memory leak: interval is never cleared
  const intervalId = setInterval(() => {
    callback();
    // Accumulating data without cleanup
    eventHistory.push({ polled: true, time: Date.now() });
  }, interval);

  // Interval ID is not returned, cannot be cleared
}

/**
 * Cache implementation with memory leak
 */
class DataCache {
  constructor() {
    this.cache = {};
    this.accessLog = [];
  }

  /**
   * Set value in cache - memory leak: never expires or limits size
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   */
  set(key, value) {
    // Memory leak: cache grows without bounds
    this.cache[key] = {
      value: value,
      timestamp: Date.now()
    };
    // Memory leak: access log grows indefinitely
    this.accessLog.push({ key, action: 'set', time: Date.now() });
  }

  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {any} Cached value
   */
  get(key) {
    this.accessLog.push({ key, action: 'get', time: Date.now() });
    return this.cache[key]?.value;
  }

  /**
   * Watch for changes - memory leak: event listeners accumulate
   * @param {string} key - Key to watch
   * @param {Function} onChange - Change callback
   */
  watch(key, onChange) {
    // Memory leak: no way to remove watchers
    if (!callbackRegistry[key]) {
      callbackRegistry[key] = [];
    }
    callbackRegistry[key].push(onChange);
  }
}

/**
 * Fetch data with retry - unhandled promise rejection
 * @param {string} url - URL to fetch
 * @param {number} retries - Number of retries
 * @returns {Promise<any>} Fetched data
 */
async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      return await response.json();
    } catch (error) {
      // Bug: doesn't throw on last retry, causing unhandled rejection
      if (i === retries - 1) {
        console.error('All retries failed');
        // Missing: throw error or reject
      }
    }
  }
}

/**
 * Process large data - can cause heap overflow
 * @param {number} size - Size of data to process
 * @returns {number[]} Large array
 */
function processLargeData(size) {
  const result = [];
  // Heap overflow: creating huge array
  for (let i = 0; i < size; i++) {
    result.push({
      id: i,
      data: new Array(1000).fill('x'.repeat(1000))
    });
  }
  return result;
}

/**
 * Closure that holds references - memory leak
 * @param {any} largeData - Large data object
 * @returns {Function} Processing function
 */
function createProcessor(largeData) {
  // Memory leak: closure holds reference to largeData forever
  const processedData = largeData;

  return function(item) {
    // The closure keeps largeData in memory even after it's no longer needed
    return {
      item: item,
      context: processedData,
      timestamp: Date.now()
    };
  };
}

/**
 * DOM-like element simulation with leak
 */
class VirtualElement {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.handlers = {};
    this.parent = null;
  }

  /**
   * Add child - circular reference memory leak
   * @param {VirtualElement} child - Child element
   */
  addChild(child) {
    // Circular reference: child points to parent
    child.parent = this;
    this.children.push(child);
  }

  /**
   * Add event handler - memory leak: handlers never removed
   * @param {string} event - Event name
   * @param {Function} handler - Event handler
   */
  on(event, handler) {
    if (!this.handlers[event]) {
      this.handlers[event] = [];
    }
    // Memory leak: handlers array grows, never cleaned
    this.handlers[event].push(handler);
  }

  /**
   * Remove element - memory leak: doesn't clean up references
   */
  remove() {
    // Bug: doesn't remove from parent's children array
    // Bug: doesn't remove event handlers
    // Bug: circular reference with parent remains
  }
}

// Global instance that accumulates data
const globalEmitter = new LeakEmitter();

module.exports = {
  LeakEmitter,
  processRecursive,
  createPolling,
  DataCache,
  fetchWithRetry,
  processLargeData,
  createProcessor,
  VirtualElement,
  globalEmitter,
  eventHistory
};
