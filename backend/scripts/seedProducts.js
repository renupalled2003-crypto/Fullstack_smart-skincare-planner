require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/Product");

const products = [
  {
    name: "Gentle Daily Cleanser",
    category: "Cleanser",
    description: "A mild, fragrance-free cleanser for a simple daily routine.",
    purpose: "Removes everyday oil and surface impurities without a scrub.",
    suitableSkinTypes: ["Normal", "Dry", "Sensitive"],
    usageInstructions: "Massage onto damp skin and rinse. Stop use if irritation occurs."
  },
  {
    name: "Balancing Gel Cleanser",
    category: "Cleanser",
    description: "A lightweight gel cleanser for skin that tends to feel oily.",
    purpose: "Cleanses the skin as part of a gentle daily routine.",
    suitableSkinTypes: ["Normal", "Oily", "Combination"],
    usageInstructions: "Use a small amount on damp skin, then rinse thoroughly."
  },
  {
    name: "Hydrating Toner",
    category: "Toner",
    description: "A simple hydrating toner with a lightweight feel.",
    purpose: "Adds a layer of hydration after cleansing.",
    suitableSkinTypes: ["Normal", "Dry", "Combination", "Sensitive"],
    usageInstructions: "Apply gently with clean hands after cleansing."
  },
  {
    name: "Daily Hydration Serum",
    category: "Serum",
    description: "A lightweight, fragrance-free serum for everyday hydration.",
    purpose: "Supports a comfortable, hydrated feel.",
    suitableSkinTypes: ["Normal", "Dry", "Oily", "Combination", "Sensitive"],
    usageInstructions: "Apply a few drops to clean skin and follow with moisturizer."
  },
  {
    name: "Barrier Support Moisturizer",
    category: "Moisturizer",
    description: "A basic moisturizer with a comfortable, non-greasy finish.",
    purpose: "Helps reduce moisture loss and soften the feel of dry skin.",
    suitableSkinTypes: ["Normal", "Dry", "Sensitive"],
    usageInstructions: "Apply to clean skin. Use a smaller amount if preferred."
  },
  {
    name: "Lightweight Daily Moisturizer",
    category: "Moisturizer",
    description: "A lightweight daily moisturizer for combination or oily-feeling skin.",
    purpose: "Provides everyday hydration without a heavy feel.",
    suitableSkinTypes: ["Normal", "Oily", "Combination"],
    usageInstructions: "Smooth a thin layer over clean skin morning or evening."
  },
  {
    name: "Broad-Spectrum SPF 30+",
    category: "Sunscreen",
    description: "A broad-spectrum sunscreen for daily daytime use.",
    purpose: "Helps protect exposed skin from ultraviolet radiation when used as directed.",
    suitableSkinTypes: ["Normal", "Dry", "Oily", "Combination", "Sensitive"],
    usageInstructions: "Apply generously before sun exposure and reapply as directed on the label."
  },
  {
    name: "Overnight Moisture Cream",
    category: "Night cream",
    description: "A comforting night cream for an evening skincare routine.",
    purpose: "Provides a final layer of moisture before bedtime.",
    suitableSkinTypes: ["Normal", "Dry", "Sensitive"],
    usageInstructions: "Apply a thin layer as the final step of your evening routine."
  }
];

async function seedProducts() {
  try {
    await connectDB();
    await Promise.all(products.map(product =>
      Product.updateOne({ name: product.name }, { $set: product }, { upsert: true })
    ));
    console.log(`Seeded ${products.length} sample products into MongoDB.`);
  } catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
