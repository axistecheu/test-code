// Microservices module with real-world issues

const axios = require('axios');
const EventEmitter = require('events');

// MICROSERVICE ISSUE: Hardcoded service URLs
const SERVICES = {
  user: 'http://user-service:3001',
  order: 'http://order-service:3002',
  payment: 'http://payment-service:3003',
  inventory: 'http://inventory-service:3004',
  notification: 'http://notification-service:3005',
  email: 'http://email-service:3006'
};

// MICROSERVICE ISSUE: No service discovery
// MICROSERVICE ISSUE: No health check registry

/**
 * Service client - no circuit breaker
 */
class ServiceClient {
  constructor(serviceName) {
    this.serviceUrl = SERVICES[serviceName];
    // MICROSERVICE ISSUE: No timeout configuration
    // MICROSERVICE ISSUE: No retry logic
    // MICROSERVICE ISSUE: No circuit breaker
  }

  async get(path) {
    // MICROSERVICE ISSUE: No timeout
    // MICROSERVICE ISSUE: No retry
    const response = await axios.get(`${this.serviceUrl}${path}`);
    return response.data;
  }

  async post(path, data) {
    // MICROSERVICE ISSUE: No circuit breaker
    const response = await axios.post(`${this.serviceUrl}${path}`, data);
    return response.data;
  }
}

/**
 * Distributed transaction - no saga pattern
 * @param {object} orderData - Order data
 * @returns {Promise<object>} Order result
 */
async function createOrder(orderData) {
  // MICROSERVICE ISSUE: No distributed transaction
  // MICROSERVICE ISSUE: No compensation on failure

  const userClient = new ServiceClient('user');
  const orderClient = new ServiceClient('order');
  const paymentClient = new ServiceClient('payment');
  const inventoryClient = new ServiceClient('inventory');

  // Step 1: Validate user
  const user = await userClient.get(`/users/${orderData.userId}`);
  if (!user) {
    throw new Error('User not found');
  }

  // Step 2: Check inventory
  // MICROSERVICE ISSUE: No lock on inventory
  const inventory = await inventoryClient.get(`/inventory/${orderData.productId}`);
  if (inventory.quantity < orderData.quantity) {
    throw new Error('Insufficient inventory');
  }

  // Step 3: Create order
  // MICROSERVICE ISSUE: If payment fails, order is orphaned
  const order = await orderClient.post('/orders', orderData);

  // Step 4: Process payment
  // MICROSERVICE ISSUE: No idempotency
  const payment = await paymentClient.post('/payments', {
    orderId: order.id,
    amount: order.total,
    userId: orderData.userId
  });

  // Step 5: Update inventory
  // MICROSERVICE ISSUE: If this fails, payment already processed
  await inventoryClient.post('/inventory/decrease', {
    productId: orderData.productId,
    quantity: orderData.quantity
  });

  // MICROSERVICE ISSUE: No event publishing for consistency
  return order;
}

/**
 * Saga orchestrator - broken implementation
 */
class SagaOrchestrator {
  constructor() {
    this.steps = [];
    this.compensations = [];
  }

  addStep(name, execute, compensate) {
    this.steps.push({ name, execute, compensate });
  }

  async execute() {
    const completedSteps = [];

    for (const step of this.steps) {
      try {
        // MICROSERVICE ISSUE: No timeout per step
        await step.execute();
        completedSteps.push(step);
      } catch (error) {
        // MICROSERVICE ISSUE: Compensation not awaited
        // MICROSERVICE ISSUE: No compensation failure handling
        for (const completed of completedSteps.reverse()) {
          completed.compensate();
        }
        throw error;
      }
    }
  }
}

/**
 * Service discovery - not implemented
 */
class ServiceDiscovery {
  constructor() {
    // MICROSERVICE ISSUE: In-memory registry - lost on restart
    this.registry = {};
  }

  register(name, url) {
    // MICROSERVICE ISSUE: No health check
    // MICROSERVICE ISSUE: No TTL
    this.registry[name] = url;
  }

  discover(name) {
    // MICROSERVICE ISSUE: No load balancing
    // MICROSERVICE ISSUE: Returns single URL
    return this.registry[name];
  }

  deregister(name) {
    delete this.registry[name];
  }
}

/**
 * Load balancer - round robin only
 */
class LoadBalancer {
  constructor() {
    this.indexes = {};
  }

  select(serviceName, instances) {
    // MICROSERVICE ISSUE: No health checking
    // MICROSERVICE ISSUE: No weighted routing
    if (!this.indexes[serviceName]) {
      this.indexes[serviceName] = 0;
    }

    const index = this.indexes[serviceName] % instances.length;
    this.indexes[serviceName]++;

    // MICROSERVICE ISSUE: Could return unhealthy instance
    return instances[index];
  }
}

/**
 * Circuit breaker - broken implementation
 */
class CircuitBreaker {
  constructor(serviceName, options = {}) {
    this.serviceName = serviceName;
    this.failureThreshold = options.failureThreshold || 5;
    this.failureCount = 0;
    this.state = 'CLOSED';
    // MICROSERVICE ISSUE: No half-open state timeout
    // MICROSERVICE ISSUE: No success count reset
  }

  async execute(fn) {
    if (this.state === 'OPEN') {
      // MICROSERVICE ISSUE: Never transitions to half-open
      throw new Error(`Circuit breaker is OPEN for ${this.serviceName}`);
    }

    try {
      const result = await fn();
      // MICROSERVICE ISSUE: Doesn't reset failure count on success
      return result;
    } catch (error) {
      this.failureCount++;

      if (this.failureCount >= this.failureThreshold) {
        this.state = 'OPEN';
        // MICROSERVICE ISSUE: No timeout to transition to half-open
      }

      throw error;
    }
  }
}

/**
 * Event bus - no durability
 */
class EventBus extends EventEmitter {
  constructor() {
    super();
    // MICROSERVICE ISSUE: In-memory only
    // MICROSERVICE ISSUE: No persistence
    // MICROSERVICE ISSUE: No replay
  }

  publish(event) {
    // MICROSERVICE ISSUE: Fire and forget
    this.emit(event.type, event);

    // MICROSERVICE ISSUE: No acknowledgment
    // MICROSERVICE ISSUE: No retry on failure
  }

  subscribe(eventType, handler) {
    // MICROSERVICE ISSUE: No dead letter queue
    this.on(eventType, async (event) => {
      try {
        await handler(event);
      } catch (error) {
        // MICROSERVICE ISSUE: Error swallowed
        console.error('Handler failed:', error);
      }
    });
  }
}

/**
 * Distributed tracing - missing
 */
class Tracer {
  startSpan(name) {
    // MICROSERVICE ISSUE: Not propagating trace context
    return {
      spanId: Math.random().toString(36),
      // MICROSERVICE ISSUE: No parent span
      // MICROSERVICE ISSUE: No sampling
      finish: () => {
        // MICROSERVICE ISSUE: Not recording span
      }
    };
  }

  injectHeaders(headers) {
    // MICROSERVICE ISSUE: Not injecting trace headers
    return headers;
  }

  extractHeaders(headers) {
    // MICROSERVICE ISSUE: Not extracting trace headers
    return null;
  }
}

/**
 * Inter-service communication - synchronous
 */
async function getUserWithOrders(userId) {
  const userClient = new ServiceClient('user');
  const orderClient = new ServiceClient('order');

  // MICROSERVICE ISSUE: Synchronous chain
  const user = await userClient.get(`/users/${userId}`);
  const orders = await orderClient.get(`/orders?userId=${userId}`);

  // MICROSERVICE ISSUE: N+1 calls for order items
  for (const order of orders) {
    order.items = await orderClient.get(`/orders/${order.id}/items`);
  }

  return { ...user, orders };
}

/**
 * API Gateway - no rate limiting
 */
class APIGateway {
  constructor() {
    // MICROSERVICE ISSUE: No rate limiting
    // MICROSERVICE ISSUE: No request transformation
    // MICROSERVICE ISSUE: No response caching
  }

  async route(serviceName, path, method, data) {
    // MICROSERVICE ISSUE: No authentication check
    // MICROSERVICE ISSUE: No request logging
    const client = new ServiceClient(serviceName);

    if (method === 'GET') {
      return client.get(path);
    } else if (method === 'POST') {
      return client.post(path, data);
    }
  }
}

/**
 * Configuration management - no centralization
 */
class ConfigService {
  constructor() {
    // MICROSERVICE ISSUE: Each service has own config
    this.config = {};
  }

  get(key) {
    // MICROSERVICE ISSUE: No default value
    // MICROSERVICE ISSUE: No validation
    return this.config[key];
  }

  set(key, value) {
    // MICROSERVICE ISSUE: Not propagated to other services
    this.config[key] = value;
  }
}

/**
 * Health check aggregation - no timeout
 */
async function checkAllServices() {
  const health = {};

  // MICROSERVICE ISSUE: Sequential checks
  for (const [name, url] of Object.entries(SERVICES)) {
    try {
      // MICROSERVICE ISSUE: No timeout
      const response = await axios.get(`${url}/health`);
      health[name] = response.data;
    } catch (error) {
      // MICROSERVICE ISSUE: No distinction between error types
      health[name] = { status: 'unhealthy' };
    }
  }

  return health;
}

/**
 * Message queue - no acknowledgment
 */
class MessageQueue {
  constructor() {
    // MICROSERVICE ISSUE: In-memory queue
    this.queue = [];
    this.consumers = [];
  }

  enqueue(message) {
    // MICROSERVICE ISSUE: No persistence
    // MICROSERVICE ISSUE: No priority
    this.queue.push(message);
    this.notifyConsumers();
  }

  dequeue() {
    // MICROSERVICE ISSUE: No locking
    return this.queue.shift();
  }

  subscribe(consumer) {
    // MICROSERVICE ISSUE: No load balancing among consumers
    this.consumers.push(consumer);
  }

  notifyConsumers() {
    // MICROSERVICE ISSUE: Not waiting for acknowledgment
    while (this.queue.length > 0 && this.consumers.length > 0) {
      const message = this.dequeue();
      for (const consumer of this.consumers) {
        consumer(message);
      }
    }
  }
}

/**
 * Service mesh - not implemented
 */
class ServiceMesh {
  // MICROSERVICE ISSUE: No sidecar proxy
  // MICROSERVICE ISSUE: No mTLS
  // MICROSERVICE ISSUE: No traffic splitting
  // MICROSERVICE ISSUE: No observability

  getProxyConfig(serviceName) {
    return {
      // MICROSERVICE ISSUE: Returns empty config
    };
  }
}

/**
 * Idempotency - not implemented correctly
 */
const processedRequests = new Map();

async function idempotentCall(requestId, fn) {
  // MICROSERVICE ISSUE: In-memory store - lost on restart
  if (processedRequests.has(requestId)) {
    return processedRequests.get(requestId);
  }

  const result = await fn();

  // MICROSERVICE ISSUE: No TTL on stored results
  processedRequests.set(requestId, result);

  return result;
}

/**
 * Retry with backoff - exponential backoff broken
 */
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      // MICROSERVICE ISSUE: Linear backoff instead of exponential
      await new Promise(resolve => setTimeout(resolve, 1000 * i));

      // MICROSERVICE ISSUE: Retries on all errors
      if (i === maxRetries - 1) {
        throw error;
      }
    }
  }
}

/**
 * Bulkhead - not implemented
 */
class Bulkhead {
  constructor(maxConcurrent) {
    this.maxConcurrent = maxConcurrent;
    this.current = 0;
  }

  async execute(fn) {
    // MICROSERVICE ISSUE: No queue - rejects immediately
    if (this.current >= this.maxConcurrent) {
      throw new Error('Bulkhead full');
    }

    this.current++;
    try {
      return await fn();
    } finally {
      this.current--;
    }
  }
}

/**
 * Service versioning - no version in routes
 */
class VersionedService {
  constructor() {
    // MICROSERVICE ISSUE: No version management
    this.versions = {};
  }

  registerVersion(version, handler) {
    this.versions[version] = handler;
  }

  async call(version, method, data) {
    // MICROSERVICE ISSUE: No fallback to older version
    const handler = this.versions[version];
    if (!handler) {
      throw new Error('Version not found');
    }
    return handler[method](data);
  }
}

module.exports = {
  ServiceClient,
  createOrder,
  SagaOrchestrator,
  ServiceDiscovery,
  LoadBalancer,
  CircuitBreaker,
  EventBus,
  Tracer,
  APIGateway,
  ConfigService,
  checkAllServices,
  MessageQueue,
  ServiceMesh,
  idempotentCall,
  retryWithBackoff,
  Bulkhead,
  VersionedService,
  SERVICES
};
