require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDatabase = require('../config/db');
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const User = require('../models/user.model');

// The three categories required by the brief, in the order the storefront
// should present them.
const categoryNames = ['Men', 'Women', 'teens'];

const products = [
  {
    name: 'Charcoal Wool Blazer',
    description:
      'A structured single-breasted blazer in Italian wool, cut for a sharp shoulder and a clean drape.',
    price: 189,
    quantity: 8,
    category: 'Men',
    published: true,
  },
  {
    name: 'Oxford Cotton Shirt',
    description:
      'Crisp long-staple cotton with a soft roll collar — equally at home under a blazer or on its own.',
    price: 69,
    quantity: 15,
    category: 'Men',
    published: true,
  },
  {
    name: 'Slim Fit Chinos',
    description:
      'Garment-dyed cotton twill with a touch of stretch and a tapered leg that keeps its shape.',
    price: 79,
    quantity: 0,
    category: 'Men',
    published: false,
  },
  {
    name: 'Silk Wrap Dress',
    description:
      'Bias-cut sandwashed silk that moves with you, finished with a softly tied waist.',
    price: 149,
    quantity: 12,
    category: 'Women',
    published: true,
  },
  {
    name: 'Pleated Midi Skirt',
    description:
      'Fine knife pleats in a fluid crepe, designed to catch the light without adding volume.',
    price: 89,
    quantity: 10,
    category: 'Women',
    published: true,
  },
  {
    name: 'Cashmere Cardigan',
    description:
      'A relaxed boyfriend fit in two-ply cashmere, with mother-of-pearl buttons and ribbed cuffs.',
    price: 129,
    quantity: 6,
    category: 'Women',
    published: false,
  },
  {
    name: 'Linen Summer Dress',
    description:
      'Breathable European linen with adjustable straps and deep side pockets for warm afternoons.',
    price: 99,
    quantity: 14,
    category: 'Women',
    published: true,
  },
  {
    name: 'Graphic Cotton Tee',
    description:
      'Heavyweight organic cotton with a relaxed boxy cut and a screen-printed studio graphic.',
    price: 29,
    quantity: 25,
    category: 'teens',
    published: true,
  },
  {
    name: 'Oversized Denim Jacket',
    description:
      'Vintage-wash denim with dropped shoulders, roomy patch pockets and a softly frayed hem.',
    price: 79,
    quantity: 9,
    category: 'teens',
    published: true,
  },
  {
    name: 'Pleated School Skirt',
    description:
      'A hard-wearing poly-cotton pleat with an elastic back waistband for all-day comfort.',
    price: 49,
    quantity: 11,
    category: 'teens',
    published: false,
  },
];

// Demo accounts for Assignment 4. The password is stored only as a bcrypt
// hash; the plain values below are printed once so the marker can sign in.
const demoUsers = [
  {
    name: 'Store Admin',
    email: 'admin@dressroom.test',
    password: 'Dressroom123!',
    role: 'admin',
  },
  {
    name: 'Demo Shopper',
    email: 'customer@dressroom.test',
    password: 'Customer123!',
    role: 'customer',
  },
];

async function seedDatabase() {
  try {
    await connectDatabase();

    // Start from a known state for the catalogue every time the seed runs.
    await Promise.all([Product.deleteMany({}), Category.deleteMany({})]);

    await Category.insertMany(categoryNames.map((name) => ({ name })));
    const inserted = await Product.insertMany(products);

    // Upsert the demo accounts without deleting accounts created at runtime.
    for (const demo of demoUsers) {
      const passwordHash = await bcrypt.hash(demo.password, 10);
      await User.findOneAndUpdate(
        { email: demo.email },
        {
          name: demo.name,
          email: demo.email,
          passwordHash,
          role: demo.role,
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );
    }

    console.log(
      `Seeded ${inserted.length} products and ${categoryNames.length} categories into "${mongoose.connection.name}".`
    );
    console.log(`Seeded ${demoUsers.length} demo users:`);
    for (const demo of demoUsers) {
      console.log(`  ${demo.role}: ${demo.email} / ${demo.password}`);
    }
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
