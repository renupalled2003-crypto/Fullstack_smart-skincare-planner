const mongoose = require("mongoose");

const skinConcerns = [
  "Acne", "Pimples", "Dark spots", "Pigmentation", "Dryness",
  "Uneven skin tone", "Blackheads", "Wrinkles"
];

const skinProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, sparse: true, index: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  skinType: {
    type: String,
    enum: ["Normal", "Dry", "Oily", "Combination", "Sensitive", "Not sure"],
    default: "Not sure"
  },
  concerns: { type: [{ type: String, enum: skinConcerns }], default: [] },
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
