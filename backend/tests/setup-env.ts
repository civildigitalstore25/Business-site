import { existsSync } from "node:fs";

// Runs in each test worker before any app module is imported.
if (existsSync(".env")) process.loadEnvFile(".env");
process.env.NODE_ENV = "test";
if (!process.env.TEST_DATABASE_URL) throw new Error("TEST_DATABASE_URL is required to run tests");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.COOKIE_SECURE = "false";
