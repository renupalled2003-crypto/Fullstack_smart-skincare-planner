const mongoose = require("mongoose");

const routineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    timeOfDay: {
      type: String,
      enum: ["Morning", "Evening"],
      required: true
    },
    productName: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: ["Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Night cream", "Other"],
      required: true
    },
    skinType: {
      type: String,
      enum: ["Normal", "Dry", "Oily", "Combination", "Sensitive", "Not sure"],
      default: "Not sure"
    },
    concern: {
      type: String,
      trim: true,
      default: ""
    },
    notes: {
      type: String,
      trim: true,
      default: ""
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedDate: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Routine", routineSchema);
