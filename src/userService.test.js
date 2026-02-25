// Test file with various testing issues

const { expect } = require('chai');
const sinon = require('sinon');
const UserService = require('./userService');

// TESTING ISSUE: Test without any assertions
describe('UserService', () => {
  it('should create user', () => {
    const service = new UserService();
    service.createUser({ name: 'John' });
    // TESTING ISSUE: No expect/assert statement
  });
});

// TESTING ISSUE: Testing implementation details
describe('UserService internal', () => {
  it('should use private method _validateEmail', () => {
    const service = new UserService();
    // TESTING ISSUE: Testing private method
    const result = service._validateEmail('test@test.com');
    expect(result).to.be.true;
  });
});

// TESTING ISSUE: Flaky test due to timing
describe('Async operations', () => {
  it('should fetch data eventually', (done) => {
    const service = new UserService();
    service.fetchUser(1);
    // TESTING ISSUE: Arbitrary timeout, flaky
    setTimeout(() => {
      expect(service.cache[1]).to.exist;
      done();
    }, 100);
  });
});

// TESTING ISSUE: Test depends on external state
describe('Global state', () => {
  it('should increment counter', () => {
    // TESTING ISSUE: Depends on global state
    const before = globalCounter;
    incrementGlobal();
    expect(globalCounter).to.equal(before + 1);
  });
});

// TESTING ISSUE: Mock not restored
describe('API calls', () => {
  it('should call API', () => {
    // TESTING ISSUE: Mock not restored in afterEach
    sinon.stub(fetch, 'get').returns(Promise.resolve({ data: [] }));
    const service = new UserService();
    service.fetchAll();
  });
  // Missing afterEach to restore stub
});

// TESTING ISSUE: Hard-coded test data
describe('User validation', () => {
  it('should validate user', () => {
    // TESTING ISSUE: Hard-coded values, hard to understand
    const user = { n: 'j', a: 25, e: 'j@j.com' };
    expect(validate(user)).to.be.true;
  });
});

// TESTING ISSUE: Testing multiple things in one test
describe('User CRUD', () => {
  it('should handle all operations', () => {
    const service = new UserService();
    // TESTING ISSUE: Testing create, read, update, delete in one test
    const user = service.create({ name: 'Test' });
    expect(user.id).to.exist;

    const fetched = service.get(user.id);
    expect(fetched.name).to.equal('Test');

    service.update(user.id, { name: 'Updated' });
    expect(service.get(user.id).name).to.equal('Updated');

    service.delete(user.id);
    expect(service.get(user.id)).to.be.undefined;
  });
});

// TESTING ISSUE: No edge cases tested
describe('Math utilities', () => {
  it('should add numbers', () => {
    // TESTING ISSUE: Only happy path, no edge cases
    expect(add(2, 3)).to.equal(5);
  });
  // Missing: negative numbers, decimals, zero, null, undefined
});

// TESTING ISSUE: Using only.toBeTruthy() instead of specific assertions
describe('Boolean checks', () => {
  it('should return true for valid input', () => {
    const result = validateEmail('test@test.com');
    // TESTING ISSUE: Too generic, could pass for wrong reasons
    expect(result).to.be.true;
  });
});

// TESTING ISSUE: Catching errors incorrectly
describe('Error handling', () => {
  it('should throw on invalid input', () => {
    // TESTING ISSUE: Try-catch pattern is verbose and error-prone
    try {
      throwError();
    } catch (e) {
      expect(e.message).to.equal('Error');
    }
  });
});

// TESTING ISSUE: Test with side effects
describe('Database operations', () => {
  before(() => {
    // TESTING ISSUE: Writing to real database
    db.insert({ id: 1, name: 'Test' });
  });

  after(() => {
    // TESTING ISSUE: Cleanup might not run if test fails
    db.delete(1);
  });

  it('should find user', () => {
    const user = db.find(1);
    expect(user.name).to.equal('Test');
  });
});

// TESTING ISSUE: Snapshot testing overused
describe('UI components', () => {
  it('should render correctly', () => {
    const component = render(<UserCard />);
    // TESTING ISSUE: Snapshot tests catch too many false positives
    expect(component).toMatchSnapshot();
  });
});

// TESTING ISSUE: Not testing error paths
describe('Success cases only', () => {
  it('should return user', async () => {
    const user = await fetchUser(1);
    expect(user).to.exist;
  });
  // TESTING ISSUE: No test for when user doesn't exist
});

// TESTING ISSUE: Sleeping in tests
describe('Slow tests', () => {
  it('should wait for animation', async () => {
    startAnimation();
    // TESTING ISSUE: Using sleep makes tests slow
    await sleep(1000);
    expect(isAnimationComplete()).to.be.true;
  });
});

// TESTING ISSUE: Shared mutable state between tests
describe('Shared state', () => {
  let service;
  let user;

  before(() => {
    service = new UserService();
  });

  it('creates user', () => {
    user = service.create({ name: 'Test' });
    expect(user.id).to.exist;
  });

  it('updates user', () => {
    // TESTING ISSUE: Depends on previous test's state
    service.update(user.id, { name: 'Updated' });
    expect(user.name).to.equal('Updated');
  });
});

// TESTING ISSUE: Over-mocking
describe('Over-mocked', () => {
  it('should process data', () => {
    // TESTING ISSUE: Everything is mocked, testing nothing real
    const mockDb = { find: sinon.stub().returns({ id: 1 }) };
    const mockCache = { get: sinon.stub().returns(null) };
    const mockLogger = { log: sinon.stub() };

    const result = processData(mockDb, mockCache, mockLogger);
    expect(result).to.exist;
  });
});

// TESTING ISSUE: Skipping tests instead of fixing
describe('Broken tests', () => {
  it.skip('should work but is broken', () => {
    // TESTING ISSUE: Skipped test, technical debt
    expect(brokenFunction()).to.equal('expected');
  });

  it('should pass @skip-ci', () => {
    // TESTING ISSUE: Conditional skip, test not run in CI
    if (process.env.CI) return;
    expect(localOnlyTest()).to.be.true;
  });
});

// TESTING ISSUE: Describing "what" instead of "behavior"
describe('Function return values', () => {
  it('returns true', () => {
    expect(isValid()).to.be.true;
  });
  // TESTING ISSUE: Should describe behavior:
  // "when email is valid" -> "should return true"
});

// TESTING ISSUE: No cleanup of timers/intervals
describe('Timers', () => {
  it('should poll for updates', () => {
    const service = new UserService();
    service.startPolling();
    // TESTING ISSUE: Interval never cleared
    expect(service.isPolling).to.be.true;
  });
});

// TESTING ISSUE: Test only passes in specific order
describe('Order-dependent', () => {
  it('first test sets up state', () => {
    setState('test');
    expect(getState()).to.equal('test');
  });

  it('second test relies on first', () => {
    // TESTING ISSUE: Fails if run in isolation
    expect(getState()).to.equal('test');
  });
});

// TESTING ISSUE: Using production config in tests
describe('Production config', () => {
  it('should connect to production', () => {
    // TESTING ISSUE: Using real API endpoint
    const client = new ApiClient('https://api.production.com');
    expect(client.isConnected()).to.be.true;
  });
});

// TESTING ISSUE: Large test file with no organization
// TESTING ISSUE: No describe blocks for grouping related tests
it('test1', () => { expect(true).to.be.true; });
it('test2', () => { expect(false).to.be.false; });
it('test3', () => { expect(1).to.equal(1); });

// TESTING ISSUE: Commented out tests
// it('should validate phone', () => {
//   expect(validatePhone('1234567890')).to.be.true;
// });

// TESTING ISSUE: No test for race conditions
describe('Concurrent access', () => {
  it('should handle single request', () => {
    const result = processRequest({ id: 1 });
    expect(result).to.exist;
  });
  // TESTING ISSUE: No test for concurrent requests
});

// TESTING ISSUE: Testing framework-specific instead of behavior
describe('React component', () => {
  it('should have correct state', () => {
    const wrapper = mount(<Component />);
    // TESTING ISSUE: Testing component state instead of rendered output
    expect(wrapper.state('isLoading')).to.be.false;
  });
});

// TESTING ISSUE: Assertion after done() is called
describe('Async with done', () => {
  it('should handle async', (done) => {
    asyncOperation((result) => {
      done();
      // TESTING ISSUE: Assertion after done() - won't fail test
      expect(result).to.equal('expected');
    });
  });
});

// TESTING ISSUE: Only happy path tested
describe('API client', () => {
  it('should fetch data successfully', async () => {
    const data = await client.fetch('/users');
    expect(data).to.be.an('array');
  });
  // TESTING ISSUE: No tests for:
  // - Network errors
  // - Timeout
  // - 401/403/500 responses
  // - Malformed responses
});
