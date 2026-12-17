const mongoose = require('mongoose');
const Product = require('../models/product.model');
const escapeRegex = require('../utils/escapeRegex');

/**
 * GET /api/products
 * GET /api/products?name=kw
 * Returns every product, or every product whose name contains the given
 * keyword (case-insensitive).
 */
async function getAllProducts(req, res, next) {
  try {
    const keyword = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    const filter = keyword
      ? { name: { $regex: escapeRegex(keyword), $options: 'i' } }
      : {};

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/products/published
 * Returns only the products that have been published to the storefront.
 */
async function getPublishedProducts(req, res, next) {
  try {
    const products = await Product.find({ published: true }).sort({
      createdAt: -1,
    });
    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/products/:id
 * Returns a single product, or 404 when the id is not in the database.
 */
async function getProductById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json(product);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/products
 * Creates a product from the JSON body and answers with 201 Created.
 */
async function createProduct(req, res, next) {
  try {
    const { name, description, price, quantity, category, published } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      quantity,
      category,
      published,
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/products/:id
 * Updates the supplied fields and returns the updated document.
 */
async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    // _id is immutable; strip it so a client cannot try to replace it.
    const updates = { ...req.body };
    delete updates._id;

    const product = await Product.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json(product);
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/products/:id
 * Removes one product and returns the deleted document.
 */
async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json({
      message: 'Product removed',
      product,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/products
 * Removes every product and reports how many documents were deleted.
 */
async function deleteAllProducts(req, res, next) {
  try {
    const result = await Product.deleteMany({});
    res.status(200).json({
      message: 'All products removed',
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllProducts,
  getPublishedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteAllProducts,
};
