module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  testPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/',
    '/dist/',
    '/build/',
    '/src/'
  ],
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest'
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
    '!**/*.module.ts',
    '!**/*.entity.ts',
    '!**/*.dto.ts',
    '!**/*.decorator.ts',
    '!**/*.filter.ts',
    '!**/*.guard.ts',
    '!**/*.interceptor.ts',
    '!**/*.pipe.ts',
    '!**/*.spec.ts',
    '!**/*.test.ts',
    '!**/main.ts',
    '!**/index.ts',
    '!**/test/**',
    '!**/node_modules/**',
    '!**/coverage/**',
    '!**/dist/**',
    '!**/build/**',
    '!**/config/env.config.ts',
    '!**/config/jwt.config.ts'
  ],
  coverageDirectory: '../coverage',
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json',
    'json-summary'
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50
    }
  },
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  testTimeout: 30000,
  verbose: true,
  clearMocks: true,
  restoreMocks: true,
  resetMocks: true,
  // Configuraciones adicionales para mejorar la cobertura
  collectCoverage: false,
  coverageProvider: 'v8',
  // Asegurar que se mida la cobertura de archivos específicos
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/test/',
    '/coverage/',
    '/dist/',
    '/build/',
    '\\.spec\\.ts$',
    '\\.test\\.ts$',
    '\\.dto\\.ts$',
    '\\.entity\\.ts$',
    '\\.module\\.ts$',
    'main\\.ts$',
    'index\\.ts$',
    'config/env\\.config\\.ts$',
    'config/jwt\\.config\\.ts$'
  ]
}; 