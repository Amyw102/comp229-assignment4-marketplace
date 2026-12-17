/**
 * Central authentication settings.
 * Values come from .env so the secret can be changed without touching code.
 */
const JWT_SECRET =
  process.env.JWT_SECRET || 'comp229-assignment4-dev-secret-change-me-in-production';

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const AUTH_COOKIE_NAME = 'token';
const AUTH_COOKIE_MAX_AGE_MS = 60 * 60 * 1000; // 1 hour, matching the default JWT lifetime.

module.exports = {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_MAX_AGE_MS,
};
