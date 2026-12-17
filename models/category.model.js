const mongoose = require('mongoose');

/**
 * Category document stored in the "categories" collection.
 * The marketplace ships with Men, Women and teens.
 */
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
    collection: 'categories',
  }
);

module.exports = mongoose.model('Category', categorySchema);
