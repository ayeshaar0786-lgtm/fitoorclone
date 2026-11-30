const express = require("express");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const productsHandler = require("./api/products/products.js");
const productByIdHandler = require("./api/products/[id].js");

const app = express();
const PORT = process.env.PORT || 5000;

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- API Routes ---
app.all("/api/products", (req, res) => productsHandler(req, res));

app.all("/api/products/:id", (req, res) => {
  req.query.id = req.params.id;
  return productByIdHandler(req, res);
});

// Unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found." });
});

// --- Frontend ---
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Unknown page
app.use((req, res) => {
  res.status(404).send("Page not found.");
});

// --- Start Server ---
// On Vercel, just export app. Locally, listen on PORT.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;