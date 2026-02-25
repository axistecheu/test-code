// GraphQL API with real-world issues

const { gql, ApolloServer } = require('apollo-server');
const { buildFederatedSchema } = require('@apollo/federation');

// GRAPHQL ISSUE: No depth limit
// GRAPHQL ISSUE: No complexity analysis

const typeDefs = gql`
  # GRAPHQL ISSUE: No pagination on users list
  type Query {
    users: [User]
    user(id: ID!): User
    posts: [Post]
    post(id: ID!): Post
    # GRAPHQL ISSUE: No limit on search results
    search(query: String!): [SearchResult]
  }

  type User {
    id: ID!
    name: String
    email: String
    # GRAPHQL ISSUE: N+1 problem - posts resolver called for each user
    posts: [Post]
    # GRAPHQL ISSUE: Deep nesting without limits
    friends: [User]
    friendsOfFriends: [User]
  }

  type Post {
    id: ID!
    title: String
    content: String
    # GRAPHQL ISSUE: N+1 problem
    author: User
    # GRAPHQL ISSUE: No pagination on comments
    comments: [Comment]
    # GRAPHQL ISSUE: Large field without throttle
    fullContent: String
  }

  type Comment {
    id: ID!
    text: String
    author: User
    # GRAPHQL ISSUE: Circular reference possible
    replies: [Comment]
  }

  union SearchResult = User | Post

  type Mutation {
    # GRAPHQL ISSUE: No rate limiting on mutations
    createUser(input: CreateUserInput!): User!
    updateUser(id: ID!, input: UpdateUserInput!): User
    deleteUser(id: ID!): Boolean
    createPost(input: CreatePostInput!): Post!
  }

  # GRAPHQL ISSUE: No input validation
  input CreateUserInput {
    name: String
    email: String
  }

  input UpdateUserInput {
    name: String
    email: String
  }

  input CreatePostInput {
    title: String
    content: String
    authorId: ID!
  }
`;

// GRAPHQL ISSUE: In-memory data store (no database)
const users = [];
const posts = [];
const comments = [];

const resolvers = {
  Query: {
    // GRAPHQL ISSUE: No pagination, returns all users
    users: async () => {
      return users;
    },

    // GRAPHQL ISSUE: No error handling for not found
    user: async (_, { id }) => {
      return users.find(u => u.id === id);
    },

    // GRAPHQL ISSUE: No pagination, returns all posts
    posts: async () => {
      return posts;
    },

    // GRAPHQL ISSUE: N+1 query problem
    search: async (_, { query }) => {
      // GRAPHQL ISSUE: Loading all data into memory
      const matchedUsers = users.filter(u =>
        u.name.includes(query) || u.email.includes(query)
      );
      const matchedPosts = posts.filter(p =>
        p.title.includes(query) || p.content.includes(query)
      );

      return [...matchedUsers, ...matchedPosts];
    }
  },

  User: {
    // GRAPHQL ISSUE: N+1 problem - called for each user
    posts: async (user) => {
      return posts.filter(p => p.authorId === user.id);
    },

    // GRAPHQL ISSUE: N+1 problem
    friends: async (user) => {
      // GRAPHQL ISSUE: No pagination
      return user.friendIds?.map(id => users.find(u => u.id === id)) || [];
    },

    // GRAPHQL ISSUE: Exponential complexity
    friendsOfFriends: async (user) => {
      const friends = user.friendIds?.map(id => users.find(u => u.id === id)) || [];
      const friendsOfFriends = [];

      for (const friend of friends) {
        const fof = friend.friendIds?.map(id => users.find(u => u.id === id)) || [];
        friendsOfFriends.push(...fof);
      }

      return friendsOfFriends;
    }
  },

  Post: {
    // GRAPHQL ISSUE: N+1 problem
    author: async (post) => {
      return users.find(u => u.id === post.authorId);
    },

    // GRAPHQL ISSUE: N+1 problem + no pagination
    comments: async (post) => {
      return comments.filter(c => c.postId === post.id);
    },

    // GRAPHQL ISSUE: Expensive field without throttle
    fullContent: async (post) => {
      // GRAPHQL ISSUE: Could be huge content
      return post.content + '\n\n' + post.extendedContent;
    }
  },

  Comment: {
    // GRAPHQL ISSUE: N+1 problem
    author: async (comment) => {
      return users.find(u => u.id === comment.authorId);
    },

    // GRAPHQL ISSUE: Recursive without depth limit
    replies: async (comment) => {
      return comments.filter(c => c.parentId === comment.id);
    }
  },

  Mutation: {
    // GRAPHQL ISSUE: No input validation
    createUser: async (_, { input }) => {
      // GRAPHQL ISSUE: No email format validation
      // GRAPHQL ISSUE: No duplicate email check
      const user = {
        id: Date.now().toString(),
        ...input
      };
      users.push(user);
      return user;
    },

    // GRAPHQL ISSUE: No authorization check
    updateUser: async (_, { id, input }) => {
      const index = users.findIndex(u => u.id === id);
      if (index === -1) {
        // GRAPHQL ISSUE: Returns null instead of throwing error
        return null;
      }
      users[index] = { ...users[index], ...input };
      return users[index];
    },

    // GRAPHQL ISSUE: No authorization check
    deleteUser: async (_, { id }) => {
      const index = users.findIndex(u => u.id === id);
      if (index === -1) {
        // GRAPHQL ISSUE: Returns true even if not found
        return true;
      }
      users.splice(index, 1);
      return true;
    },

    createPost: async (_, { input }) => {
      // GRAPHQL ISSUE: No validation that author exists
      const post = {
        id: Date.now().toString(),
        ...input,
        createdAt: new Date()
      };
      posts.push(post);
      return post;
    }
  }
};

// GRAPHQL ISSUE: No context for authentication
const server = new ApolloServer({
  typeDefs,
  resolvers,
  // GRAPHQL ISSUE: No context setup
  context: ({ req }) => {
    // GRAPHQL ISSUE: Not extracting user from request
    return {};
  },
  // GRAPHQL ISSUE: No plugins for logging, metrics, etc.
  plugins: []
});

/**
 * GraphQL middleware - missing error handling
 */
function graphqlMiddleware(req, res, next) {
  // GRAPHQL ISSUE: No query complexity check
  // GRAPHQL ISSUE: No depth limit enforcement
  next();
}

/**
 * Batch query resolver - no batching optimization
 */
const batchResolvers = {
  User: {
    // GRAPHQL ISSUE: Not using DataLoader for batching
    posts: async (user, _, { loaders }) => {
      // Should use: return loaders.posts.load(user.id)
      return posts.filter(p => p.authorId === user.id);
    }
  }
};

/**
 * Subscription resolver - no authentication
 */
const subscriptionResolvers = {
  Subscription: {
    // GRAPHQL ISSUE: No authentication on subscription
    userCreated: {
      subscribe: () => pubsub.asyncIterator(['USER_CREATED'])
    },
    // GRAPHQL ISSUE: No authorization - anyone can subscribe
    messageSent: {
      subscribe: (_, { channelId }) => {
        // GRAPHQL ISSUE: No check if user has access to channel
        return pubsub.asyncIterator([`MESSAGE_${channelId}`]);
      }
    }
  }
};

/**
 * Federation resolver - circular dependency
 */
const federationResolvers = {
  User: {
    __resolveReference: async (reference) => {
      // GRAPHQL ISSUE: Could cause infinite loop in federation
      return users.find(u => u.id === reference.id);
    }
  }
};

/**
 * Custom scalar - no validation
 */
const scalarResolvers = {
  // GRAPHQL ISSUE: DateTime scalar without validation
  DateTime: {
    serialize: (value) => value.toISOString(),
    parseValue: (value) => {
      // GRAPHQL ISSUE: No validation of date
      return new Date(value);
    },
    parseLiteral: (ast) => {
      // GRAPHQL ISSUE: No error handling
      return new Date(ast.value);
    }
  },

  // GRAPHQL ISSUE: Email scalar that accepts anything
  Email: {
    serialize: (value) => value,
    parseValue: (value) => {
      // GRAPHQL ISSUE: No email validation
      return value;
    }
  }
};

/**
 * Query complexity - not calculated
 */
function calculateQueryComplexity(query) {
  // GRAPHQL ISSUE: Always returns 0
  return 0;
}

/**
 * Persisted queries - not implemented securely
 */
const persistedQueries = {};

async function resolvePersistedQuery(queryId) {
  // GRAPHQL ISSUE: No hash verification
  // GRAPHQL ISSUE: Stored queries never expire
  return persistedQueries[queryId];
}

/**
 * File upload - no size limit
 */
const Upload = require('graphql-upload/Upload.js');

const uploadResolvers = {
  Mutation: {
    // GRAPHQL ISSUE: No file size limit
    // GRAPHQL ISSUE: No file type validation
    uploadFile: async (_, { file }) => {
      const { createReadStream, filename } = await file;

      // GRAPHQL ISSUE: Streaming to memory
      const stream = createReadStream();
      const chunks = [];

      for await (const chunk of stream) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    }
  }
};

/**
 * DataLoader - incorrectly implemented
 */
class UserDataLoader {
  constructor() {
    this.cache = new Map();
  }

  async load(id) {
    // GRAPHQL ISSUE: Not batching requests
    if (this.cache.has(id)) {
      return this.cache.get(id);
    }

    const user = users.find(u => u.id === id);
    this.cache.set(id, user);

    // GRAPHQL ISSUE: Cache never clears
    return user;
  }

  async loadMany(ids) {
    // GRAPHQL ISSUE: Sequential loading instead of batch
    return ids.map(id => this.load(id));
  }
}

/**
 * Query whitelisting - not enforced
 */
function isQueryAllowed(query) {
  // GRAPHQL ISSUE: Always returns true
  return true;
}

/**
 * Error formatting - exposes internals
 */
function formatError(error) {
  // GRAPHQL ISSUE: Exposing internal error details
  return {
    message: error.message,
    // GRAPHQL ISSUE: Exposing stack trace
    extensions: {
      stacktrace: error.extensions?.exception?.stacktrace,
      code: error.extensions?.code
    }
  };
}

/**
 * Query logging - logs sensitive data
 */
function logQuery(query, variables, context) {
  // GRAPHQL ISSUE: Logging potentially sensitive variables
  console.log('Query:', query);
  console.log('Variables:', JSON.stringify(variables));
  console.log('Context:', JSON.stringify(context));
}

/**
 * Response cache - no cache control
 */
const responseCache = {};

function cacheResponse(queryHash, response) {
  // GRAPHQL ISSUE: No TTL
  // GRAPHQL ISSUE: No cache invalidation
  responseCache[queryHash] = response;
}

/**
 * Schema stitching - no error boundaries
 */
async function stitchSchemas(schemas) {
  // GRAPHQL ISSUE: No timeout on remote schemas
  // GRAPHQL ISSUE: No fallback if remote fails
  return schemas;
}

module.exports = {
  typeDefs,
  resolvers,
  server,
  batchResolvers,
  subscriptionResolvers,
  federationResolvers,
  scalarResolvers,
  uploadResolvers,
  UserDataLoader,
  graphqlMiddleware,
  calculateQueryComplexity,
  resolvePersistedQuery,
  isQueryAllowed,
  formatError,
  logQuery,
  cacheResponse,
  stitchSchemas
};
