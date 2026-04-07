const AsyncStorageMock = {
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
};

module.exports = AsyncStorageMock;
module.exports.default = AsyncStorageMock;
module.exports.__esModule = true;
