const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/user.model');
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_MAX_AGE_MS,
} = require('../config/auth');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

/* -------------------------------------------------------------------------- */
/* Token and cookie helpers                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Create a signed JWT. The payload identifies the user and their role; the
 * password hash is never placed in the token.
 */
function issueToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Store the JWT in an HttpOnly cookie so browser JavaScript cannot read it.
 */
function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // local HTTP development; set true behind HTTPS
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
    path: '/',
  });
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
  });
}

/**
 * Only allow relative redirects, and never back to an auth page.
 */
function safeNext(value) {
  if (typeof value !== 'string') return '';
  if (!value.startsWith('/') || value.startsWith('//')) return '';
  if (
    value.startsWith('/login') ||
    value.startsWith('/register') ||
    value.startsWith('/logout')
  ) {
    return '';
  }
  return value;
}

/* -------------------------------------------------------------------------- */
/* Shared account logic                                                       */
/* -------------------------------------------------------------------------- */

async function createUserFromInput({ name, email, password }) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!cleanName) throw httpError(400, 'Please enter your name.');
  if (!EMAIL_PATTERN.test(cleanEmail)) {
    throw httpError(400, 'Please enter a valid email address.');
  }
  if (rawPassword.length < 8) {
    throw httpError(400, 'Password must be at least 8 characters long.');
  }
  if (Buffer.byteLength(rawPassword, 'utf8') > 72) {
    throw httpError(400, 'Password is too long.');
  }

  const existing = await User.findOne({ email: cleanEmail });
  if (existing) {
    throw httpError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(rawPassword, 10);
  const user = await User.create({
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    role: 'customer',
  });

  return user;
}

async function verifyCredentials(email, password) {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!cleanEmail || !rawPassword) {
    throw httpError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: cleanEmail });
  const passwordMatches = user
    ? await bcrypt.compare(rawPassword, user.passwordHash)
    : false;

  if (!user || !passwordMatches) {
    // Same message for unknown email and wrong password.
    throw httpError(401, 'Invalid email or password.');
  }

  return user;
}

/* -------------------------------------------------------------------------- */
/* JSON API                                                                   */
/* -------------------------------------------------------------------------- */

async function apiRegister(req, res, next) {
  try {
    const user = await createUserFromInput(req.body);
    const token = issueToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: 'An account with this email already exists.' });
    }
    return next(error);
  }
}

async function apiLogin(req, res, next) {
  try {
    const user = await verifyCredentials(req.body.email, req.body.password);
    const token = issueToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      message: 'Signed in successfully.',
      token,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    return next(error);
  }
}

function apiMe(req, res) {
  return res.status(200).json({ user: req.user.toPublicJSON() });
}

function apiLogout(req, res) {
  clearAuthCookie(res);
  return res.status(200).json({
    message: 'Logged out. Discard the JWT on the client.',
  });
}

/* -------------------------------------------------------------------------- */
/* Server-rendered pages                                                      */
/* -------------------------------------------------------------------------- */

function showLogin(req, res) {
  if (req.user) return res.redirect('/dashboard');

  return res.render('login', {
    pageTitle: 'Login — Dressroom',
    error: null,
    notice: req.query.registered
      ? 'Account created successfully. You can sign in now.'
      : '',
    values: { email: '' },
    next: safeNext(req.query.next),
  });
}

async function loginPage(req, res, next) {
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  const nextUrl = safeNext(req.body.next);

  try {
    const user = await verifyCredentials(req.body.email, req.body.password);
    setAuthCookie(res, issueToken(user));
    return res.redirect(nextUrl || '/dashboard');
  } catch (error) {
    if (!error.status) return next(error);

    return res.status(error.status).render('login', {
      pageTitle: 'Login — Dressroom',
      error: error.message,
      notice: '',
      values: { email },
      next: nextUrl,
    });
  }
}

function showRegister(req, res) {
  if (req.user) return res.redirect('/dashboard');

  return res.render('register', {
    pageTitle: 'Register — Dressroom',
    error: null,
    values: { name: '', email: '' },
    next: safeNext(req.query.next),
  });
}

async function registerPage(req, res, next) {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  const nextUrl = safeNext(req.body.next);

  try {
    if (req.body.password !== req.body.confirmPassword) {
      throw httpError(400, 'The two passwords do not match.');
    }

    const user = await createUserFromInput({
      name,
      email,
      password: req.body.password,
    });
    setAuthCookie(res, issueToken(user));
    return res.redirect(nextUrl || '/dashboard');
  } catch (error) {
    if (!error.status) return next(error);

    return res.status(error.status).render('register', {
      pageTitle: 'Register — Dressroom',
      error: error.message,
      values: { name, email },
      next: nextUrl,
    });
  }
}

function logoutPage(req, res) {
  clearAuthCookie(res);
  return res.redirect('/?loggedOut=1');
}

async function dashboardPage(req, res, next) {
  try {
    const [productCount, categoryCount, publishedCount] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Product.countDocuments({ published: true }),
    ]);

    const memberSince = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(req.user.createdAt);

    return res.render('dashboard', {
      pageTitle: 'Dashboard — Dressroom',
      stats: { productCount, categoryCount, publishedCount },
      memberSince,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  apiRegister,
  apiLogin,
  apiMe,
  apiLogout,
  showLogin,
  loginPage,
  showRegister,
  registerPage,
  logoutPage,
  dashboardPage,
};
