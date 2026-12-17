const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { JWT_SECRET, AUTH_COOKIE_NAME } = require('../config/auth');

/**
 * Read the JWT from the Authorization header (API clients) or from the
 * HttpOnly cookie (server-rendered pages).
 */
function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return req.cookies ? req.cookies[AUTH_COOKIE_NAME] : null;
}

/**
 * Attach the signed-in user to req.user and res.locals.currentUser.
 * A missing, expired or invalid token simply leaves the visitor as a guest;
 * it never throws, so public pages keep working.
 */
async function attachUser(req, res, next) {
  res.locals.currentUser = null;

  const token = extractToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (user) {
      req.user = user;
      res.locals.currentUser = user;
    }
  } catch (error) {
    // Invalid or expired token: treat the request as a guest.
  }

  return next();
}

/**
 * Protect an API route or a page.
 * API requests receive 401 JSON; page requests are redirected to /login and
 * returned to the original URL after a successful sign-in.
 */
function verifyToken(req, res, next) {
  if (req.user) return next();

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(401).json({
      message: 'Authentication required. Provide a valid JWT in the Authorization header.',
    });
  }

  const nextUrl = encodeURIComponent(req.originalUrl);
  return res.redirect(`/login?next=${nextUrl}`);
}

module.exports = { attachUser, verifyToken, extractToken };
