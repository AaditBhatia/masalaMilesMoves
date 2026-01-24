module.exports = {
  testEnvironment: 'node',
  rootDir: '..',
  testMatch: [
    '<rootDir>/integrationTests/**/*.test.js',
    '<rootDir>/integrationTests/**/*.spec.js'
  ],
  coverageDirectory: '<rootDir>/integrationTests/coverage',
  collectCoverageFrom: [
    'backend/**/*.js',
    'api/**/*.js',
    '!**/node_modules/**',
    '!**/coverage/**'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/backend/__tests__/'
  ],
  verbose: true,
  testTimeout: 30000,
  maxWorkers: 1
};
