require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product");
const { getProductExtras } = require("../utils/productExtras");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const products = await Product.find();

  for (const p of products) {
    Object.assign(p, getProductExtras(p));
    await p.save();
  }

  console.log(`Reset extras for ${products.length} products`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
