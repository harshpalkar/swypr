module.exports = {
  testEnvironment: "node",
  globalSetup: "<rootDir>/src/tests/test-utils/global-setup.js",
  globalTeardown: "<rootDir>/src/tests/test-utils/global-teardown.js",
  // the spec files share one database
  maxWorkers: 1,
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.spec.ts"],
  transform: {
    "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
  moduleFileExtensions: ["ts", "js"],
};
