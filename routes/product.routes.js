const express = require('express');
const productController = require('../controllers/product.controller');
const { verifyToken } = require('../middleware/auth.middleware');

const router = express.Router();

// Collection level routes: reading is public; writing requires a valid JWT.
router
  .route('/')
  .get(productController.getAllProducts)
  .post(verifyToken, productController.createProduct)
  .delete(verifyToken, productController.deleteAllProducts);

// Registered before "/:id" so "published" is not mistaken for a product id.
router.get('/published', productController.getPublishedProducts);

// Document level routes: reading is public; updating and deleting require a JWT.
router
  .route('/:id')
  .get(productController.getProductById)
  .put(verifyToken, productController.updateProduct)
  .delete(verifyToken, productController.deleteProduct);

module.exports = router;
