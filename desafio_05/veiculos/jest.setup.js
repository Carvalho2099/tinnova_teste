// Jest setup for all test types

// Increase timeout for integration and e2e tests
jest.setTimeout(30000);

// Suppress console logs during tests unless explicitly needed
if (process.env.NODE_ENV === 'test') {
  const originalConsole = console;
  global.console = {
    ...console,
    // Suppress logs during tests but keep errors
    log: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
    warn: jest.fn(),
    error: originalConsole.error,
  };
}

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Global test utilities
global.testUtils = {
  // Helper to create test data
  createMockVeiculo: (overrides = {}) => ({
    veiculo: 'Test Vehicle',
    marca: 'Honda',
    ano: 2022,
    cor: 'Azul',
    descricao: 'Test description',
    vendido: false,
    ...overrides,
  }),
  
  // Helper to wait for promises
  sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Helper to generate unique names
  generateUniqueName: () => `Test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
};
