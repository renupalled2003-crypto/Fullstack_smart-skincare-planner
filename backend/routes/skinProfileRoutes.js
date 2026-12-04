const express = require("express");
const SkinProfile = require("../models/SkinProfile");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const profile = await SkinProfile.findOne({
      $or: [{ userId: req.user.id }, { email: req.user.email }]
    });
    res.json(profile || {});
  } catch (e) {
    res.status(500).json({ message: "Could not fetch profile" });
  }
});

async function saveProfile(req, res) {
  try {
    const { skinType, concerns, ageGroup, sensitivity, allergies, notes } = req.body || {};
    if (concerns !== undefined && (!Array.isArray(concerns) || concerns.some(item => typeof item !== "string"))) {
      return res.status(400).json({ message: "Concerns must be a list of selections" });
    }
    const profile = await SkinProfile.findOneAndUpdate(
      { $or: [{ userId: req.user.id }, { email: req.user.email }] },
      {
        $set: {
          userId: req.user.id,
          email: req.user.email,
          skinType,
          concerns,
          ageGroup,
          sensitivity,
          allergies,
          notes
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );
    res.json(profile);
  } catch (e) {
    res.status(400).json({ message: "Could not save your profile. Check the selected values and try again." });
  }
}

router.post("/", saveProfile);
router.put("/", saveProfile);

module.exports = router;
