const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/product");

// Fields the client must never set directly.
// Reviews are added only through the reviews route.
const PROTECTED_FIELDS = ["_id", "__v", "reviews", "averageRating"];

function stripProtected(body) {
  const data = { ...body };
  PROTECTED_FIELDS.forEach((field) => delete data[field]);
  return data;
}

function sendError(res, status, message) {
  return res.status(status).json({ message });
}

function handleError(res, error, fallbackMessage) {
  console.error(fallbackMessage, error);

  if (error.name === "ValidationError" || error.name === "CastError") {
    return sendError(res, 400, "Product data is not valid.");
  }

  return sendError(res, 500, fallbackMessage);
}

// GET /api/products
exports.getProducts = async (req, res) => {
  try {
    await connectDB();

    const filter = {};
    if (req.query.category) {
      // String() prevents query objects like ?category[$ne]=x from being used
      filter.category = String(req.query.category);
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return res.status(200).json(products);
  } catch (error) {
    return handleError(res, error, "Could not load products.");
  }
};

// GET /api/products/:id
exports.getProductById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendError(res, 400, "Invalid product ID.");
  }

  try {
    await connectDB();

    const product = await Product.findById(id).lean();
    if (!product) return sendError(res, 404, "Product not found.");

    return res.status(200).json(product);
  } catch (error) {
    return handleError(res, error, "Could not load product.");
  }
};

// POST /api/products
exports.createProduct = async (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return sendError(res, 400, "Product data is required.");
  }

  const data = stripProtected(req.body);

  if (!data.name) {
    return sendError(res, 400, "Product name is required.");
  }

  try {
    await connectDB();

    const product = await Product.create(data);
    return res.status(201).json(product);
  } catch (error) {
    return handleError(res, error, "Could not create product.");
  }
};

// PUT /api/products/:id
exports.updateProduct = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendError(res, 400, "Invalid product ID.");
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return sendError(res, 400, "Product data is required.");
  }

  const update = stripProtected(req.body);

  if (Object.keys(update).length === 0) {
    return sendError(res, 400, "No valid fields to update.");
  }

  try {
    await connectDB();

    const product = await Product.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!product) return sendError(res, 404, "Product not found.");

    return res.status(200).json(product);
  } catch (error) {
    return handleError(res, error, "Could not update product.");
  }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendError(res, 400, "Invalid product ID.");
  }

  try {
    await connectDB();

    const product = await Product.findByIdAndDelete(id);
    if (!product) return sendError(res, 404, "Product not found.");

    return res.status(200).json({ message: "Product deleted successfully." });
  } catch (error) {
    return handleError(res, error, "Could not delete product.");
  }
};