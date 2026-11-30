const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required."],
      trim: true,
    },
    price: {
      type: Number,
      default: 0,
      min: [0, "Price cannot be negative."],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    image: {
      type: String,
      required: [true, "Product image is required."],
      trim: true,
    },
    mockup: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: "Paintings",
    },
    subcategory: {
      type: String,
      trim: true,
    },
    medium: {
      type: String,
      trim: true,
    },
    orientation: {
      type: String,
      enum: ["Square", "Vertical", "Horizontal"],
    },
    size: {
      type: String,
      trim: true,
    },
    weight: {
      type: String,
      trim: true,
    },
    frame: {
      type: String,
      trim: true,
    },
    dimension: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);