const DISCOUNT_RATE = 0.2; // 20% off

const REVIEWERS = ["Ayesha", "Sara", "Hamza", "Fatima", "Ali", "Zainab", "Omar", "Mariam"];

const COMMENTS = [
  "Beautiful work. The colors are even better in person.",
  "Packed carefully and delivered on time.",
  "Exactly as shown. Very happy with the purchase.",
  "Great detail and finish. Would recommend.",
  "It looks amazing on my wall.",
];

const MEDIUMS = [
  "Oil on canvas",
  "Acrylic on canvas",
  "Watercolor on paper",
  "Acrylic on board",
  "Mixed media",
];

const SIZES = ["12 x 16 in", "18 x 24 in", "24 x 36 in", "30 x 40 in"];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

// Returns a number between 0 and 1, same input always gives same output
function seeded(key, salt) {
  const x = Math.sin(hashString(key + salt)) * 10000;
  return x - Math.floor(x);
}

function getProductExtras(product) {
  const key = String(product._id || product.title);
  const title = product.title || "This artwork";

  // Price: Rs. 2,000 to Rs. 10,000, rounded to nearest 100
  const price = Math.round((2000 + Math.floor(seeded(key, "price") * 8001)) / 100) * 100;
  const discountPrice = Math.round(price * (1 - DISCOUNT_RATE));

  // 2 to 5 reviews
  const reviewCount = 2 + Math.floor(seeded(key, "count") * 4);
  const reviews = Array.from({ length: reviewCount }, (_, i) => ({
    name: REVIEWERS[Math.floor(seeded(key, "name" + i) * REVIEWERS.length)],
    rating: 3 + Math.floor(seeded(key, "rate" + i) * 3), // 3 to 5
    comment: COMMENTS[Math.floor(seeded(key, "comment" + i) * COMMENTS.length)],
  }));

  const averageRating = Number(
    (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
  );

  return {
    price,
    discountPrice,
    discountPercent: 20,
    medium: MEDIUMS[Math.floor(seeded(key, "medium") * MEDIUMS.length)],
    size: SIZES[Math.floor(seeded(key, "size") * SIZES.length)],
    description: `${title} is an original handcrafted artwork from Fitoor. Ready to frame and display.`,
    reviews,
    averageRating,
  };
}

module.exports = { getProductExtras };