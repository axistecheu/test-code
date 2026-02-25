// User service module - violates multiple best practices

// Bad: Using var instead of const/let
var defaultTimeout = 5000;
var maxRetries = 3;

// Bad: Magic numbers without constants
function calculateDiscount(price) {
  return price * 0.15; // What is 0.15? Should be named constant
}

// Bad: Function does too many things (violates Single Responsibility)
function processUser(user) {
  // Validate
  if (!user.email || !user.name) {
    throw new Error('Invalid user');
  }

  // Transform
  user.email = user.email.toLowerCase();
  user.name = user.name.trim();
  user.createdAt = new Date();

  // Save to database
  saveToDatabase(user);

  // Send email
  sendWelcomeEmail(user);

  // Log
  console.log('User processed:', user);

  // Update cache
  updateCache(user.id, user);

  return user;
}

// Bad: Using == instead of ===
function isActive(status) {
  return status == 'active';
}

// Bad: Nested callbacks (callback hell)
function getUserData(userId, callback) {
  fetchUser(userId, function(user) {
    fetchProfile(user.profileId, function(profile) {
      fetchSettings(profile.settingsId, function(settings) {
        fetchPermissions(settings.permissionId, function(permissions) {
          callback({
            user: user,
            profile: profile,
            settings: settings,
            permissions: permissions
          });
        });
      });
    });
  });
}

// Bad: Catching error but not handling it
function deleteUser(userId) {
  try {
    removeUser(userId);
  } catch (e) {
    // Empty catch block - silently swallowing errors
  }
}

// Bad: Returning different types
function getUser(id) {
  if (!id) {
    return null; // Returns null
  }
  if (id < 0) {
    return false; // Returns boolean
  }
  return { id: id, name: 'User' }; // Returns object
}

// Bad: Modifying function arguments
function formatUserData(user, options) {
  user.formatted = true; // Mutating input parameter
  options.processed = true;
  return user;
}

// Bad: Using eval (security risk)
function calculateExpression(expr) {
  return eval(expr); // Never use eval!
}

// Bad: Using with statement (deprecated)
function updateConfig(config, key, value) {
  with (config) {
    [key] = value; // Using with is deprecated and confusing
  }
}

// Bad: Not using strict mode
// Missing: 'use strict';

// Bad: Global namespace pollution
userName = 'John'; // No var/let/const - creates global
userAge = 30;

// Bad: Constructor function without proper this handling
function UserService(url) {
  this.url = url;
  this.fetch = function() {
    // Using arrow function loses 'this' context in methods
    setTimeout(() => {
      console.log(this.url); // Works but confusing pattern
    }, 100);
  };
}

// Bad: Extending built-in prototypes
Array.prototype.first = function() {
  return this[0];
};

String.prototype.capitalize = function() {
  return this.charAt(0).toUpperCase() + this.slice(1);
};

// Bad: Synchronous operations in hot paths
function loadConfigSync() {
  // Blocking I/O in what should be async
  const fs = require('fs');
  return JSON.parse(fs.readFileSync('./config.json', 'utf8'));
}

// Bad: Not handling null/undefined
function getFullName(user) {
  return user.firstName + ' ' + user.lastName; // Crashes if user is null
}

// Bad: Hardcoded credentials
const DATABASE_URL = 'mongodb://admin:password123@localhost:27017/db';
const API_SECRET = 'sk-1234567890abcdef';

// Bad: Inconsistent naming conventions
function get_user_data() {} // snake_case in JavaScript
function getUserData() {} // camelCase
function GetUserData() {} // PascalCase for non-constructor

// Bad: Using alert in Node.js context (or in production)
function showError(message) {
  alert(message); // Doesn't work in Node.js
}

// Bad: Not using const for constants that should never change
let PI = 3.14159; // Should be const
let MAX_SIZE = 100; // Should be const

// Bad: Creating objects with new Object()
function createSettings() {
  const settings = new Object(); // Use {} instead
  const arr = new Array(); // Use [] instead
  return settings;
}

// Bad: Using document.write
function writeContent(content) {
  document.write(content); // Overwrites entire document
}

// Bad: Not using default parameters properly
function greet(name, greeting) {
  greeting = greeting || 'Hello'; // Use default parameter instead
  return greeting + ' ' + name;
}

// Bad: Promises without proper error handling
function fetchUserAsync(id) {
  return fetch('/users/' + id)
    .then(response => response.json())
    .then(data => {
      console.log(data);
      // No .catch() for error handling
    });
}

// Bad: Using for...in on arrays
function processArray(arr) {
  for (const index in arr) { // Use for...of or forEach instead
    console.log(arr[index]);
  }
}

// Bad: Checking array length instead of truthiness
function hasItems(arr) {
  if (arr.length > 0) { // Could be just: if (arr.length)
    return true;
  }
  return false;
}

// Bad: Multiple return statements at different levels
function complexValidation(data) {
  if (!data) return false;
  if (data.type === 'A') {
    if (data.value > 10) {
      return true;
    }
    return false;
  }
  if (data.type === 'B') {
    return data.enabled;
  }
  return false;
}

// Bad: Using flags as function parameters
function processData(data, shouldValidate, shouldTransform, shouldSave) {
  if (shouldValidate) {
    validate(data);
  }
  if (shouldTransform) {
    transform(data);
  }
  if (shouldSave) {
    save(data);
  }
}

module.exports = {
  processUser,
  calculateDiscount,
  isActive,
  getUserData,
  deleteUser,
  getUser,
  formatUserData,
  calculateExpression,
  updateConfig,
  UserService,
  loadConfigSync,
  getFullName,
  greet,
  fetchUserAsync,
  processArray,
  hasItems,
  complexValidation,
  processData,
  DATABASE_URL,
  API_SECRET
};
