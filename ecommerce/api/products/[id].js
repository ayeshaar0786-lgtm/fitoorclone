const mongoose = require("mongoose");
const connectDB = require("../../config/db");
const Product = require("../../models/product");

// Fields that must not be changed through a PUT request.
// Reviews are added only through the reviews route.
const PROTECTED_FIELDS = ["_id", "__v", "reviews", "averageRating"];

function sendError(res, status, message) {
  return res.status(status).json({ message });
}

function cleanUpdate(body) {
  const update = { ...body };
  PROTECTED_FIELDS.forEach((field) => delete update[field]);
  return update;
}

module.exports = async function handler(req, res) {
  try {
    const { id } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid product ID.");
    }

    await connectDB();

    switch (req.method) {
      case "GET": {
        const product = await Product.findById(id).lean();
        if (!product) return sendError(res, 404, "Product not found.");
        return res.status(200).json(product);
      }

      case "PUT": {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
          return sendError(res, 400, "Product data is required.");
        }

        const update = cleanUpdate(req.body);
        if (Object.keys(update).length === 0) {
          return sendError(res, 400, "No valid fields to update.");
        }

        const product = await Product.findByIdAndUpdate(id, update, {
          new: true,
          runValidators: true,
        }).lean();

        if (!product) return sendError(res, 404, "Product not found.");
        return res.status(200).json(product);
      }

      case "DELETE": {
        const product = await Product.findByIdAndDelete(id);
        if (!product) return sendError(res, 404, "Product not found.");
        return res.status(200).json({ message: "Product deleted successfully." });
      }

      default:
        res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
        return sendError(res, 405, "Method not allowed.");
    }
  } catch (error) {
    console.error("Product API error:", error);

    if (error.name === "ValidationError") {
      return sendError(res, 400, "Product data is not valid.");
    }

    return sendError(res, 500, "Could not process product request.");
  }
};