const express = require('express');
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const escapeRegex = require('../utils/escapeRegex');

const router = express.Router();

/**
 * GET /
 * EJS storefront that lists every product. Optional query parameters:
 *   ?category=Women  filter to one category
 *   ?name=dress      case-insensitive name search
 */
router.get('/', async (req, res, next) => {
  try {
    const activeCategory =
      typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const searchTerm =
      typeof req.query.name === 'string' ? req.query.name.trim() : '';

    const filter = {};

    if (activeCategory) {
      filter.category = activeCategory;
    }

    if (searchTerm) {
      filter.name = { $regex: escapeRegex(searchTerm), $options: 'i' };
    }

    const [products, categories] = await Promise.all([
      Product.find(filter).sort({ category: 1, name: 1 }).lean(),
      Category.find().sort({ name: 1 }).lean(),
    ]);

    const publishedCount = products.filter((product) => product.published).length;

    res.render('index', {
      pageTitle: 'Dress Store Marketplace',
      products,
      categories,
      activeCategory,
      searchTerm,
      publishedCount,
      loggedOut: req.query.loggedOut === '1',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
