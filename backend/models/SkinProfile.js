const mongoose = require("mongoose");

const skinProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, sparse: true, index: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  skinType: {
    type: String,
    enum: ["Normal", "Dry", "Oily", "Combination", "Sensitive", "Not sure"],
    default: "Not sure"
  },
  suggestedSkinType: {
    type: String,
    enum: ["Normal", "Dry", "Oily", "Combination", "Sensitive", "Not sure"],
    default: "Not sure"
  },
  analysisExplanation: { type: String, trim: true, maxlength: 500, default: "" },
  skinFeelAfterWashing: { type: String, enum: ["Tight", "Normal", "Oily", ""], default: "" },
  oilinessLevel: { type: String, enum: ["Within 2 hours", "By midday", "By evening", "Rarely", ""], default: "" },
  drynessLevel: { type: String, enum: ["None", "Mild", "Moderate", "Severe", ""], default: "" },
  concerns: { type: [{ type: String, trim: true, maxlength: 60 }], default: [] },
  additionalConcerns: { type: String, trim: true, maxlength: 300, default: "" },
  recommendations: [{
    _id: false,
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    reason: { type: String, required: true, trim: true, maxlength: 300 }
  }],
  ageGroup: {
    type: String,
    enum: ["Under 18", "18-24", "25-34", "35-44", "45-54", "55+", "Prefer not to say"],
    default: "Prefer not to say"
  },
  sensitivity: {
    type: String,
    enum: ["Not sure", "Not sensitive", "Mildly sensitive", "Very sensitive"],
    default: "Not sure"
  },
  allergies: { type: String, trim: true, default: "" },
  notes: { type: String, trim: true, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("SkinProfile", skinProfileSchema);
