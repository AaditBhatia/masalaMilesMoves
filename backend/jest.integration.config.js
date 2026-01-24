module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    '**/*.js',
    '!node_modules/**',
    '!coverage/**',
    '!jest.config.js',
    '!jest.integration.config.js',
    '!**/__tests__/**'
  ],
  testMatch: [
    '**/__tests__/integration/**/*.test.js',
    '**/__tests__/integration/**/*.spec.js'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/data/'
  ],
  verbose: true,
  // Longer timeout for integration tests
  testTimeout: 30000,
  // Run tests sequentially to avoid conflicts
  maxWorkers: 1
};
