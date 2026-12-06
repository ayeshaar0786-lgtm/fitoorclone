const connectDB = require("../../config/db");
const Product = require("../../models/product");

// Fields that are set by the server, never by the client on create.
// Reviews start empty and are added only through the reviews route.
const PROTECTED_FIELDS = ["_id", "__v", "reviews", "averageRating"];

function sendError(res, status, message) {
  return res.status(status).json({ message });
}

function cleanCreate(body) {
  const data = { ...body };
  PROTECTED_FIELDS.forEach((field) => delete data[field]);
  return data;
}

module.exports = async function handler(req, res) {
  try {
    switch (req.method) {
      case "GET": {
        await connectDB();
        const products = await Product.find().sort({ _id: 1 }).lean();
        return res.status(200).json(products);
      }

      case "POST": {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
          return sendError(res, 400, "Product data is required.");
        }

        const data = cleanCreate(req.body);
        if (!data.name) {
          return sendError(res, 400, "Product name is required.");
        }

        await connectDB();
        const product = await Product.create(data);
        return res.status(201).json(product);
      }

      default:
        res.setHeader("Allow", ["GET", "POST"]);
        return sendError(res, 405, "Method not allowed.");
    }
  } catch (error) {
    console.error("Products API error:", error);

    if (error.name === "ValidationError") {
      return sendError(res, 400, "Product data is not valid.");
    }

    return sendError(res, 500, "Could not process products request.");
  }
};