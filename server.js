require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

const connectDatabase = require('./config/db');
const productRoutes = require('./routes/product.routes');
const authApiRoutes = require('./routes/auth.api.routes');
const authPageRoutes = require('./routes/auth.page.routes');
const storeRoutes = require('./routes/store.routes');
const { attachUser } = require('./middleware/auth.middleware');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// View engine and shared middleware.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Read the JWT (Authorization header or HttpOnly cookie) on every request
// so pages can render the signed-in state and API routes can protect writes.
app.use(attachUser);

// Small health probe so the running server is easy to verify in a browser.
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// REST API and the EJS storefront.
app.use('/api/auth', authApiRoutes);
app.use('/api/products', productRoutes);
app.use('/', authPageRoutes);
app.use('/', storeRoutes);

app.use(notFound);
app.use(errorHandler);

/**
 * Connect to MongoDB first, then open the HTTP port. Failing fast here makes
 * a missing database obvious instead of every request timing out.
 */
async function startServer() {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`Marketplace server running at http://localhost:${PORT}`);
      console.log(`Storefront:     http://localhost:${PORT}/`);
      console.log(`Login:          http://localhost:${PORT}/login`);
      console.log(`Products API:   http://localhost:${PORT}/api/products`);
      console.log(`Auth API:       http://localhost:${PORT}/api/auth`);
    });
  } catch (error) {
    console.error('Could not start the server:', error.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;
