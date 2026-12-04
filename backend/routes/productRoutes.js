const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const SkinProfile = require("../models/SkinProfile");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();
const categories = ["Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Night cream"];
const skinTypes = ["Normal", "Dry", "Oily", "Combination", "Sensitive"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

router.get("/", async (req, res) => {
  try {
    const filter = {};
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
    const category = typeof req.query.category === "string" ? req.query.category : "";
    const skinType = typeof req.query.skinType === "string" ? req.query.skinType : "";

    if (category && category !== "All") {
      if (!categories.includes(category)) return res.status(400).json({ message: "Invalid product category" });
      filter.category = category;
    }
    if (skinType && skinType !== "All") {
      if (!skinTypes.includes(skinType)) return res.status(400).json({ message: "Invalid skin type" });
      filter.suitableSkinTypes = skinType;
    }
    if (search) {
      const expression = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: expression },
        { description: expression },
        { purpose: expression },
        { category: expression }
      ];
    }

    const products = await Product.find(filter).sort({ category: 1, name: 1 }).limit(100).lean();
    res.json(products);
  } catch (error) {
    console.error("Product search failed:", error.message);
    res.status(500).json({ message: "Could not load products" });
  }
});

router.get("/recommended", requireAuth, async (req, res) => {
  try {
    const profile = await SkinProfile.findOne({ userId: req.user.id })
      .select("suggestedSkinType skinType recommendations")
      .lean();
    if (!profile || !Array.isArray(profile.recommendations) || !profile.recommendations.length) {
      return res.json({ skinType: profile?.suggestedSkinType || null, recommendations: [] });
    }

    const productIds = profile.recommendations.map(item => item.productId);
    const products = await Product.find({ _id: { $in: productIds } }).lean();
    const byId = new Map(products.map(product => [product._id.toString(), product]));
    const recommendations = profile.recommendations
      .map(item => ({
        product: byId.get(item.productId.toString()),
        reason: item.reason
      }))
      .filter(item => item.product);

    res.json({
      skinType: profile.suggestedSkinType || profile.skinType,
      recommendations
    });
  } catch (error) {
    console.error("Recommended product lookup failed:", error.message);
    res.status(500).json({ message: "Could not load your recommended products" });
  }
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Could not load product" });
  }
});

module.exports = router;
