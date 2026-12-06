const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Reviewer name is required."],
      trim: true,
      maxlength: 60,
    },
    rating: {
      type: Number,
      required: [true, "Rating is required."],
      min: [1, "Rating must be at least 1."],
      max: [5, "Rating cannot be more than 5."],
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number.",
      },
    },
    comment: {
      type: String,
      required: [true, "Review comment is required."],
      trim: true,
      maxlength: 1000,
    },
    // Seeded reviews use "date". New reviews also get "createdAt" and "updatedAt"
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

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
    discountPrice: {
      type: Number,
      default: 0,
      min: [0, "Discount price cannot be negative."],
    },
    discountPercent: {
      type: Number,
      default: 20,
      min: [0, "Discount cannot be negative."],
      max: [100, "Discount cannot be more than 100."],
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
      default: "",
    },
    orientation: {
      type: String,
      enum: ["Square", "Vertical", "Horizontal"],
    },
    size: {
      type: String,
      trim: true,
      default: "",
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
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviews: {
      type: [reviewSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Index for the category filter on the shop page
productSchema.index({ category: 1 });

// Keep averageRating in sync whenever reviews change through save()
productSchema.pre("save", function () {
  if (this.isModified("reviews")) {
    const count = this.reviews.length;
    const total = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.averageRating = count ? Math.round((total / count) * 10) / 10 : 0;
  }
});

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);