require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product");
const { getProductExtras } = require("../utils/productExtras");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const products = await Product.find();
  let updated = 0;

  for (const p of products) {
    if (p.price > 0) continue; // already has a price, skip

    Object.assign(p, getProductExtras(p));
    await p.save();
    updated++;
  }

  console.log(`Added extras to ${updated} of ${products.length} products`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});