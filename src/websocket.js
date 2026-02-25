// WebSocket server with real-world issues

const WebSocket = require('ws');
const http = require('http');

// WEBSOCKET ISSUE: No connection limit
const server = http.createServer();
const wss = new WebSocket.Server({ server });

// WEBSOCKET ISSUE: In-memory storage - doesn't scale
const clients = new Map();
const rooms = new Map();
const messageQueue = [];

/**
 * Connection handler - no authentication
 */
wss.on('connection', (ws, req) => {
  // WEBSOCKET ISSUE: No authentication check
  // WEBSOCKET ISSUE: No rate limiting on connections
  // WEBSOCKET ISSUE: No IP-based limiting

  const clientId = Date.now().toString();

  // WEBSOCKET ISSUE: No connection cleanup on error
  clients.set(clientId, {
    ws,
    userId: null,
    rooms: [],
    lastActivity: Date.now()
  });

  // WEBSOCKET ISSUE: No heartbeat/ping-pong
  ws.on('message', (data) => {
    handleMessage(clientId, data);
  });

  ws.on('close', () => {
    // WEBSOCKET ISSUE: Partial cleanup - rooms not updated
    clients.delete(clientId);
  });

  ws.on('error', (error) => {
    // WEBSOCKET ISSUE: Error not logged
    // WEBSOCKET ISSUE: Connection not cleaned up
  });

  // WEBSOCKET ISSUE: Sending before ready
  ws.send(JSON.stringify({ type: 'connected', clientId }));
});

/**
 * Message handler - no validation
 */
function handleMessage(clientId, data) {
  let message;

  try {
    // WEBSOCKET ISSUE: No message size limit
    message = JSON.parse(data);
  } catch (e) {
    // WEBSOCKET ISSUE: Error not sent to client
    return;
  }

  // WEBSOCKET ISSUE: No message type validation
  // WEBSOCKET ISSUE: No rate limiting on messages
  const client = clients.get(clientId);
  if (!client) return;

  client.lastActivity = Date.now();

  switch (message.type) {
    case 'join':
      handleJoin(clientId, message.room);
      break;
    case 'leave':
      handleLeave(clientId, message.room);
      break;
    case 'message':
      handleChatMessage(clientId, message);
      break;
    case 'broadcast':
      handleBroadcast(clientId, message);
      break;
    default:
      // WEBSOCKET ISSUE: Unknown message type not handled
      break;
  }
}

/**
 * Join room - no authorization
 */
function handleJoin(clientId, roomId) {
  // WEBSOCKET ISSUE: No room validation
  // WEBSOCKET ISSUE: No authorization check

  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }

  rooms.get(roomId).add(clientId);

  const client = clients.get(clientId);
  client.rooms.push(roomId);

  // WEBSOCKET ISSUE: No confirmation sent
  // WEBSOCKET ISSUE: No notification to room
}

/**
 * Leave room - no cleanup
 */
function handleLeave(clientId, roomId) {
  const room = rooms.get(roomId);
  if (room) {
    room.delete(clientId);

    // WEBSOCKET ISSUE: Empty room not deleted
  }

  const client = clients.get(clientId);
  if (client) {
    // WEBSOCKET ISSUE: Not removing from client's room list
  }
}

/**
 * Chat message - no persistence
 */
function handleChatMessage(clientId, message) {
  const client = clients.get(clientId);

  // WEBSOCKET ISSUE: No message validation
  // WEBSOCKET ISSUE: No content filtering
  // WEBSOCKET ISSUE: No message size limit

  const payload = {
    type: 'message',
    from: clientId,
    room: message.room,
    content: message.content,
    timestamp: Date.now()
  };

  // WEBSOCKET ISSUE: Message not persisted
  // WEBSOCKET ISSUE: No delivery confirmation

  broadcastToRoom(message.room, payload);
}

/**
 * Broadcast - no rate limiting
 */
function handleBroadcast(clientId, message) {
  // WEBSOCKET ISSUE: Anyone can broadcast
  // WEBSOCKET ISSUE: No rate limiting

  const payload = {
    type: 'broadcast',
    from: clientId,
    content: message.content
  };

  // WEBSOCKET ISSUE: Broadcasts to everyone
  for (const [id, client] of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(payload));
    }
  }
}

/**
 * Broadcast to room - no error handling
 */
function broadcastToRoom(roomId, message) {
  const room = rooms.get(roomId);
  if (!room) return;

  const messageStr = JSON.stringify(message);

  // WEBSOCKET ISSUE: Serializing for each client
  for (const clientId of room) {
    const client = clients.get(clientId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      // WEBSOCKET ISSUE: No error handling on send
      client.ws.send(messageStr);
    }
  }
}

/**
 * Heartbeat - not implemented properly
 */
function startHeartbeat() {
  setInterval(() => {
    // WEBSOCKET ISSUE: Not tracking pong responses
    for (const [clientId, client] of clients) {
      if (Date.now() - client.lastActivity > 30000) {
        // WEBSOCKET ISSUE: Not terminating inactive connections
      }
      client.ws.ping();
    }
  }, 30000);
}

/**
 * Reconnection - not handled
 */
function handleReconnect(clientId, newWs) {
  // WEBSOCKET ISSUE: Old connection not cleaned up
  // WEBSOCKET ISSUE: Missed messages not replayed

  const client = clients.get(clientId);
  if (client) {
    client.ws = newWs;
  }
}

/**
 * Message ordering - not guaranteed
 */
async function sendOrdered(clientId, messages) {
  // WEBSOCKET ISSUE: No sequencing
  for (const message of messages) {
    const client = clients.get(clientId);
    if (client) {
      // WEBSOCKET ISSUE: Async without await
      client.ws.send(JSON.stringify(message));
    }
  }
}

/**
 * Binary data - no validation
 */
function handleBinaryMessage(clientId, data) {
  // WEBSOCKET ISSUE: No size limit
  // WEBSOCKET ISSUE: No type validation
  // WEBSOCKET ISSUE: Processing without checks

  const parsed = Buffer.from(data);
  // WEBSOCKET ISSUE: Could be huge buffer
}

/**
 * Room management - race conditions
 */
function addToRoom(clientId, roomId) {
  // WEBSOCKET ISSUE: Not atomic
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId).add(clientId);
}

/**
 * Scaling - doesn't work with multiple instances
 */
function broadcastGlobal(message) {
  // WEBSOCKET ISSUE: Only broadcasts to local instance
  // WEBSOCKET ISSUE: No Redis pub/sub for multi-instance
  for (const [id, client] of clients) {
    client.ws.send(JSON.stringify(message));
  }
}

/**
 * Authentication - broken implementation
 */
function authenticate(ws, token) {
  // WEBSOCKET ISSUE: Token not validated
  // WEBSOCKET ISSUE: Token not expired
  ws.isAuthenticated = true;
  return true;
}

/**
 * Rate limiting - not implemented
 */
const messageCounts = new Map();

function checkRateLimit(clientId) {
  // WEBSOCKET ISSUE: In-memory only
  // WEBSOCKET ISSUE: No sliding window
  const count = messageCounts.get(clientId) || 0;
  if (count > 100) {
    return false;
  }
  messageCounts.set(clientId, count + 1);
  return true;
}

/**
 * Message queue - no persistence
 */
function queueMessage(clientId, message) {
  // WEBSOCKET ISSUE: In-memory queue lost on restart
  messageQueue.push({ clientId, message });
}

function processQueue() {
  // WEBSOCKET ISSUE: No retry on failure
  while (messageQueue.length > 0) {
    const { clientId, message } = messageQueue.shift();
    const client = clients.get(clientId);
    if (client) {
      client.ws.send(JSON.stringify(message));
    }
  }
}

/**
 * Presence - not accurate
 */
function getOnlineUsers() {
  // WEBSOCKET ISSUE: Includes disconnected clients
  return Array.from(clients.keys());
}

/**
 * File transfer - no limits
 */
function handleFileTransfer(clientId, fileData) {
  // WEBSOCKET ISSUE: No file size limit
  // WEBSOCKET ISSUE: No file type validation
  // WEBSOCKET ISSUE: Loading entire file in memory

  const buffer = Buffer.from(fileData, 'base64');

  // WEBSOCKET ISSUE: No cleanup
  return buffer;
}

/**
 * Compression - not implemented
 */
function compressMessage(message) {
  // WEBSOCKET ISSUE: Not compressing messages
  return JSON.stringify(message);
}

/**
 * Connection state - not tracked
 */
function getClientState(clientId) {
  // WEBSOCKET ISSUE: Not tracking connection state
  return clients.has(clientId) ? 'connected' : 'disconnected';
}

/**
 * Graceful shutdown - not implemented
 */
function shutdown() {
  // WEBSOCKET ISSUE: Not notifying clients
  // WEBSOCKET ISSUE: Not waiting for pending messages
  wss.close();
  server.close();
}

/**
 * Logging - sensitive data exposed
 */
function logMessage(clientId, message) {
  // WEBSOCKET ISSUE: Logging full message content
  console.log(`[${clientId}] ${JSON.stringify(message)}`);
}

/**
 * Cluster support - missing
 */
function setupCluster() {
  // WEBSOCKET ISSUE: No sticky sessions
  // WEBSOCKET ISSUE: No shared state between workers
}

/**
 * Health check - incomplete
 */
function healthCheck() {
  return {
    // WEBSOCKET ISSUE: Not checking actual health
    status: 'ok',
    connections: clients.size
  };
}

module.exports = {
  wss,
  server,
  clients,
  rooms,
  handleMessage,
  handleJoin,
  handleLeave,
  handleChatMessage,
  handleBroadcast,
  broadcastToRoom,
  startHeartbeat,
  handleReconnect,
  sendOrdered,
  handleBinaryMessage,
  addToRoom,
  broadcastGlobal,
  authenticate,
  checkRateLimit,
  queueMessage,
  processQueue,
  getOnlineUsers,
  handleFileTransfer,
  compressMessage,
  getClientState,
  shutdown,
  logMessage,
  setupCluster,
  healthCheck
};
