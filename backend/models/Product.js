const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: ["Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Night cream"],
      required: true
    },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    purpose: { type: String, required: true, trim: true, maxlength: 300 },
    imageUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    suitableSkinTypes: {
      type: [{ type: String, enum: ["Normal", "Dry", "Oily", "Combination", "Sensitive"] }],
      default: []
    },
    usageInstructions: { type: String, required: true, trim: true, maxlength: 300 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
