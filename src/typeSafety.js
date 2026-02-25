// Type safety module with type issues

/**
 * No type checking on parameters
 * @param value - Any value
 * @returns Result
 */
function processValue(value) {
  // TYPE ISSUE: No type check, assumes string
  return value.toUpperCase();
}

/**
 * Implicit any type
 * @param data - Input data
 * @returns Processed data
 */
function transformData(data) {
  // TYPE ISSUE: data is implicitly 'any'
  const result = data.map(item => item.value);
  return result;
}

/**
 * Type coercion issues
 * @param a - First value
 * @param b - Second value
 * @returns Sum
 */
function addValues(a, b) {
  // TYPE ISSUE: No type check, string + number = string
  return a + b;
}

/**
 * Null/undefined not handled
 * @param user - User object
 * @returns User name
 */
function getUserName(user) {
  // TYPE ISSUE: user could be null/undefined
  return user.name;
}

/**
 * Wrong return type
 * @param items - Items array
 * @returns First item or error
 */
function getFirstItem(items) {
  // TYPE ISSUE: Returns different types (item | null | string)
  if (!items) return null;
  if (items.length === 0) return 'No items';
  return items[0];
}

/**
 * Array type mismatch
 * @param numbers - Numbers array
 * @returns Sum
 */
function sumArray(numbers) {
  // TYPE ISSUE: No check if array contains numbers
  return numbers.reduce((sum, num) => sum + num, 0);
}

/**
 * Object property access without check
 * @param config - Config object
 * @returns API URL
 */
function getApiUrl(config) {
  // TYPE ISSUE: Nested property access without null checks
  return config.server.api.url;
}

/**
 * Function parameter type mismatch
 * @param callback - Callback function
 * @param value - Value to pass
 */
function executeCallback(callback, value) {
  // TYPE ISSUE: No check if callback is a function
  callback(value);
}

/**
 * Mixed array types
 * @param data - Mixed data
 * @returns Processed
 */
function processMixedData(data) {
  // TYPE ISSUE: Array contains mixed types
  return data.map(item => {
    // Assumes all items have .length
    return item.length;
  });
}

/**
 * Enum-like without proper typing
 */
const Status = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending'
};

function getStatus(status) {
  // TYPE ISSUE: No validation that status is valid Status value
  return status.toUpperCase();
}

/**
 * Date handling without type check
 * @param date - Date input
 * @returns Formatted date
 */
function formatDate(date) {
  // TYPE ISSUE: date could be string, number, Date, or invalid
  return date.toISOString().split('T')[0];
}

/**
 * JSON parse without validation
 * @param jsonString - JSON string
 * @returns Parsed object
 */
function parseConfig(jsonString) {
  // TYPE ISSUE: No validation of parsed structure
  const config = JSON.parse(jsonString);
  return config.apiUrl; // Might not exist
}

/**
 * Optional chaining missing
 * @param user - User object
 * @returns Street name
 */
function getStreetName(user) {
  // TYPE ISSUE: No optional chaining for nested access
  return user.address.street.name;
}

/**
 * Type assertion without check
 * @param value - Unknown value
 * @returns Number
 */
function toNumber(value) {
  // TYPE ISSUE: Assumes conversion always works
  return Number(value);
}

/**
 * Generic function without constraints
 * @param items - Items
 * @returns First item
 */
function getFirst(items) {
  // TYPE ISSUE: No generic constraint, T could be anything
  return items[0];
}

/**
 * Promise type mismatch
 * @param value - Value
 * @returns Promise
 */
async function fetchValue(value) {
  // TYPE ISSUE: Sometimes returns Promise, sometimes value directly
  if (value === null) {
    return null;
  }
  return Promise.resolve(value);
}

/**
 * Event handler with any type
 * @param event - Event object
 */
function handleClick(event) {
  // TYPE ISSUE: event is implicitly 'any'
  const target = event.target;
  const value = target.value;
}

/**
 * Record type with any value
 */
const userCache = {};

function cacheUser(id, user) {
  // TYPE ISSUE: userCache values are 'any'
  userCache[id] = user;
}

function getCachedUser(id) {
  // TYPE ISSUE: Returns 'any'
  return userCache[id];
}

/**
 * Union type not handled
 * @param id - String or number ID
 * @returns Formatted ID
 */
function formatId(id) {
  // TYPE ISSUE: Doesn't handle both string and number
  return id.toUpperCase(); // Fails if id is number
}

/**
 * Tuple access without bounds check
 * @param point - Point tuple
 * @returns Z coordinate
 */
function getZCoordinate(point) {
  // TYPE ISSUE: Assumes 3D point, could be 2D
  return point[2];
}

/**
 * Class property not initialized
 */
class UserService {
  // TYPE ISSUE: Property not initialized
  apiUrl;
  apiKey;

  constructor(config) {
    this.apiUrl = config.url;
    // apiKey not set
  }

  fetchUser() {
    // TYPE ISSUE: apiKey is undefined
    return fetch(this.apiUrl, {
      headers: { 'Authorization': this.apiKey }
    });
  }
}

/**
 * Index signature too permissive
 */
function getValueByKey(obj, key) {
  // TYPE ISSUE: No check if key exists
  return obj[key];
}

/**
 * Type narrowing missing
 * @param value - String or number
 * @returns Processed value
 */
function processInput(value) {
  // TYPE ISSUE: No type narrowing before operations
  if (typeof value === 'string') {
    return value.toUpperCase();
  }
  return value.toFixed(2); // Assumes number but not narrowed
}

/**
 * Readonly violation
 */
const DEFAULTS = {
  timeout: 5000,
  retries: 3
};

function updateDefaults(key, value) {
  // TYPE ISSUE: Mutating what should be readonly
  DEFAULTS[key] = value;
}

module.exports = {
  processValue,
  transformData,
  addValues,
  getUserName,
  getFirstItem,
  sumArray,
  getApiUrl,
  executeCallback,
  processMixedData,
  getStatus,
  Status,
  formatDate,
  parseConfig,
  getStreetName,
  toNumber,
  getFirst,
  fetchValue,
  handleClick,
  cacheUser,
  getCachedUser,
  formatId,
  getZCoordinate,
  UserService,
  getValueByKey,
  processInput,
  updateDefaults,
  DEFAULTS,
  userCache
};
