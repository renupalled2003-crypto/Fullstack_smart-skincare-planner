const express = require("express");
const Routine = require("../models/Routine");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(requireAuth);
const editableFields = ["timeOfDay", "productName", "category", "skinType", "concern", "notes"];
const patchFields = [...editableFields, "completed", "completedDate"];

function getLocalDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? null : value;
}

router.get("/", async (req, res) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.timeOfDay) {
      if (!["Morning", "Evening"].includes(req.query.timeOfDay)) {
        return res.status(400).json({ message: "Time of day must be Morning or Evening" });
      }
      filter.timeOfDay = req.query.timeOfDay;
    }
    const routines = await Routine.find(filter).sort({ timeOfDay: 1, createdAt: 1 });
    res.json(routines);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch routines" });
  }
});

router.post("/", async (req, res) => {
  try {
    const input = req.body || {};
    const routine = await Routine.create({
      ...Object.fromEntries(editableFields.filter(field => input[field] !== undefined).map(field => [field, input[field]])),
      userId: req.user.id
    });
    res.status(201).json(routine);
  } catch (error) {
    res.status(400).json({ message: error.message || "Invalid routine data" });
  }
});

router.patch("/:id", async (req, res) => {
  const input = req.body || {};
  const keys = Object.keys(input);
  if (!keys.length || keys.some(key => !patchFields.includes(key))) {
    return res.status(400).json({ message: "Provide valid routine fields to update" });
  }
  if (input.completedDate !== undefined && input.completed === undefined) {
    return res.status(400).json({ message: "Completion date can only be updated with completion status" });
  }

  const update = Object.fromEntries(editableFields.filter(field => input[field] !== undefined).map(field => [field, input[field]]));
  if (input.completed !== undefined) {
    if (typeof input.completed !== "boolean") {
      return res.status(400).json({ message: "Completion status must be true or false" });
    }
    update.completed = input.completed;
    if (input.completed) {
      if (input.completedDate !== undefined && !getLocalDate(input.completedDate)) {
        return res.status(400).json({ message: "Completion date must use YYYY-MM-DD format" });
      }
      const completionDate = getLocalDate(input.completedDate) || new Date().toISOString().slice(0, 10);
      update.completedDate = completionDate;
    } else {
      update.completedDate = "";
    }
  }

  try {
    const routine = await Routine.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      update,
      { new: true, runValidators: true }
    );
    if (!routine) return res.status(404).json({ message: "Routine not found" });
    res.json(routine);
  } catch (error) {
    res.status(400).json({ message: "Could not update routine" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const routine = await Routine.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!routine) return res.status(404).json({ message: "Routine not found" });
    res.json({ message: "Routine deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Could not delete routine" });
  }
});

module.exports = router;
