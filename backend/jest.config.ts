import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  clearMocks: true,
  // Beri batas waktu memadai untuk koneksi database cloud Supabase PostgreSQL
  testTimeout: 30000,
};

export default config;
