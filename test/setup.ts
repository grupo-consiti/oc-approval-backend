// Jest setup file
// Este archivo se ejecuta antes de cada suite de tests

// Configurar timeout global para tests
jest.setTimeout(30000);

// Mock de console para evitar ruido en los tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
