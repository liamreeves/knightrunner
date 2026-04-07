module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__', '<rootDir>/src'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        jsx: 'react',
        esModuleInterop: true,
      },
    }],
  },
  moduleNameMapper: {
    // Mock native modules for unit tests
    'react-native': '<rootDir>/__mocks__/react-native.js',
    'react-native-google-mobile-ads': '<rootDir>/__mocks__/react-native-google-mobile-ads.js',
    '@react-native-async-storage/async-storage': '<rootDir>/__mocks__/async-storage.js',
    'expo-haptics': '<rootDir>/__mocks__/expo-haptics.js',
    'expo-av': '<rootDir>/__mocks__/expo-av.js',
  },
  collectCoverageFrom: [
    'src/engine/**/*.ts',
    'src/store/**/*.ts',
    '!src/**/*.d.ts',
  ],
};
