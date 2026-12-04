const express = require("express");
const SkinProfile = require("../models/SkinProfile");
const Product = require("../models/Product");
const { requireAuth } = require("../middleware/authMiddleware");
const { analyzeSkinProfile, rankProducts } = require("../utils/skinAnalysis");

const router = express.Router();
const ageGroups = ["Under 18", "18-24", "25-34", "35-44", "45-54", "55+", "Prefer not to say"];
const sensitivities = ["Not sensitive", "Mildly sensitive", "Very sensitive"];
const skinFeels = ["Tight", "Normal", "Oily"];
const oilinessLevels = ["Within 2 hours", "By midday", "By evening", "Rarely"];
const drynessLevels = ["None", "Mild", "Moderate", "Severe"];
const concernOptions = [
  "Acne", "Pimples", "Dark spots", "Pigmentation", "Dryness",
  "Uneven skin tone", "Wrinkles", "Blackheads"
];
const optionalTextLimits = { allergies: 500, notes: 1500 };

router.use(requireAuth);

async function getOwnedProfile(user) {
  let profile = await SkinProfile.findOne({ userId: user.id });
  if (profile) return profile;

  const legacyProfile = await SkinProfile.findOne({
    email: user.email,
    $or: [{ userId: null }, { userId: { $exists: false } }]
  });
  if (!legacyProfile) return null;

  legacyProfile.userId = user.id;
  await legacyProfile.save();
  return legacyProfile;
}

function isOptionalText(value, maxLength) {
  return value === undefined || (typeof value === "string" && value.length <= maxLength);
}

function validateAnalysisInput(input) {
  return input &&
    ageGroups.includes(input.ageGroup) &&
    skinFeels.includes(input.skinFeelAfterWashing) &&
    oilinessLevels.includes(input.oilinessLevel) &&
    drynessLevels.includes(input.drynessLevel) &&
    sensitivities.includes(input.sensitivity) &&
    Array.isArray(input.concerns) &&
    input.concerns.length <= concernOptions.length &&
    input.concerns.every(concern => concernOptions.includes(concern)) &&
    typeof (input.additionalConcerns || "") === "string" &&
    (input.additionalConcerns || "").trim().length <= 300 &&
    Object.entries(optionalTextLimits).every(([field, maxLength]) =>
      isOptionalText(input[field], maxLength)
    );
}

function hasCompleteAnalysisAnswers(profile) {
  return ageGroups.includes(profile.ageGroup) &&
    skinFeels.includes(profile.skinFeelAfterWashing) &&
    oilinessLevels.includes(profile.oilinessLevel) &&
    drynessLevels.includes(profile.drynessLevel) &&
    sensitivities.includes(profile.sensitivity);
}

async function analyzeAndSave(user, answers) {
  const analysis = analyzeSkinProfile(answers);
  const products = await Product.find({ suitableSkinTypes: analysis.skinType }).lean();
  const recommendations = rankProducts(
    products,
    analysis.skinType,
    answers.concerns,
    answers.additionalConcerns
  );
  const profile = await SkinProfile.findOneAndUpdate(
    { userId: user.id },
    {
      $set: {
        ...answers,
        userId: user.id,
        email: user.email,
        skinType: analysis.skinType,
        suggestedSkinType: analysis.skinType,
        analysisExplanation: analysis.explanation,
        recommendations: recommendations.map(({ product, reason }) => ({
          productId: product._id,
          reason
        }))
      }
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  return {
    profile,
    recommendations: recommendations.map(({ product, reason }) => ({ product, reason }))
  };
}

router.get("/", async (req, res) => {
  try {
    const profile = await getOwnedProfile(req.user);
    res.json(profile || {});
  } catch (error) {
    console.error("Skin profile lookup failed:", error.message);
    res.status(500).json({ message: "Could not fetch profile" });
  }
});

router.post("/analyze", async (req, res) => {
  const input = req.body || {};
  if (!validateAnalysisInput(input)) {
    return res.status(400).json({ message: "Please check your skin profile answers and try again." });
  }

  try {
    await getOwnedProfile(req.user);
    const answers = {
      ageGroup: input.ageGroup,
      skinFeelAfterWashing: input.skinFeelAfterWashing,
      oilinessLevel: input.oilinessLevel,
      drynessLevel: input.drynessLevel,
      sensitivity: input.sensitivity,
      concerns: [...new Set(input.concerns)],
      additionalConcerns: (input.additionalConcerns || "").trim(),
      allergies: (input.allergies || "").trim(),
      notes: (input.notes || "").trim()
    };
    const result = await analyzeAndSave(req.user, answers);
    res.json(result);
  } catch (error) {
    console.error("Skin profile analysis failed:", error.message);
    res.status(500).json({ message: "Could not analyze and save your skin profile." });
  }
});

async function saveProfile(req, res) {
  const input = req.body || {};
  const updates = {};

  if (input.concerns !== undefined) {
    if (!Array.isArray(input.concerns) || input.concerns.length > 12 ||
        input.concerns.some(item => typeof item !== "string" || item.trim().length > 60)) {
      return res.status(400).json({ message: "Concerns must be a list of short text selections." });
    }
    updates.concerns = [...new Set(input.concerns.map(item => item.trim()).filter(Boolean))];
  }

  const enumFields = {
    skinType: ["Normal", "Dry", "Oily", "Combination", "Sensitive", "Not sure"],
    ageGroup: ageGroups,
    sensitivity: ["Not sure", ...sensitivities],
    skinFeelAfterWashing: ["", ...skinFeels],
    oilinessLevel: ["", ...oilinessLevels],
    drynessLevel: ["", ...drynessLevels]
  };
  for (const [field, values] of Object.entries(enumFields)) {
    if (input[field] !== undefined) {
      if (!values.includes(input[field])) {
        return res.status(400).json({ message: `Invalid ${field} selection` });
      }
      updates[field] = input[field];
    }
  }

  for (const field of ["additionalConcerns", ...Object.keys(optionalTextLimits)]) {
    const maxLength = field === "additionalConcerns" ? 300 : optionalTextLimits[field];
    if (input[field] !== undefined) {
      if (typeof input[field] !== "string" || input[field].length > maxLength) {
        return res.status(400).json({ message: `${field} must be no more than ${maxLength} characters` });
      }
      updates[field] = input[field].trim();
    }
  }

  try {
    const currentProfile = await getOwnedProfile(req.user);
    const mergedProfile = { ...(currentProfile?.toObject() || {}), ...updates };
    if (hasCompleteAnalysisAnswers(mergedProfile)) {
      const result = await analyzeAndSave(req.user, {
        ageGroup: mergedProfile.ageGroup,
        skinFeelAfterWashing: mergedProfile.skinFeelAfterWashing,
        oilinessLevel: mergedProfile.oilinessLevel,
        drynessLevel: mergedProfile.drynessLevel,
        sensitivity: mergedProfile.sensitivity,
        concerns: mergedProfile.concerns || [],
        additionalConcerns: mergedProfile.additionalConcerns || "",
        allergies: mergedProfile.allergies || "",
        notes: mergedProfile.notes || ""
      });
      return res.json(result.profile);
    }

    const profile = await SkinProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { ...updates, userId: req.user.id, email: req.user.email } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json(profile);
  } catch (error) {
    console.error("Skin profile save failed:", error.message);
    res.status(400).json({ message: "Could not save your profile. Check the selected values and try again." });
  }
}

router.post("/", saveProfile);
router.put("/", saveProfile);

module.exports = router;
