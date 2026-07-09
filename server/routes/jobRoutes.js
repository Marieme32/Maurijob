const express = require("express");
const mongoose = require("mongoose");
const Job = require("../models/Job");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  next();
};

const validateJobInput = ({ title, company, description, location, requirements }) => {
  const errors = [];

  if (typeof title !== "string" || !title.trim()) {
    errors.push("Title is required");
  }

  if (typeof company !== "string" || !company.trim()) {
    errors.push("Company is required");
  }

  if (typeof description !== "string" || !description.trim()) {
    errors.push("Description is required");
  }

  if (typeof location !== "string" || !location.trim()) {
    errors.push("Location is required");
  }

  if (requirements !== undefined && !Array.isArray(requirements)) {
    errors.push("Requirements must be an array");
  }

  if (
    Array.isArray(requirements) &&
    requirements.some((requirement) => typeof requirement !== "string")
  ) {
    errors.push("Each requirement must be a string");
  }

  return errors;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* =========================
   Create Job
========================= */
router.post("/", authMiddleware, requireRole("company"), async (req, res) => {
  try {
    const {
  title,
  company,
  description,
  location,
  requirements,
  startDate,
  endDate,
} = req.body;
if (!startDate || !endDate) {
  return res.status(400).json({
    message: "Les dates sont obligatoires",
  });
}

if (new Date(endDate) <= new Date(startDate)) {
  return res.status(400).json({
    message: "La date de fin doit être après la date de début",
  });
}

    const job = new Job({
  title,
  company,
  description,
  location,
  requirements,
  startDate,
  endDate,
  status: "open",
  createdBy: req.user.id,
});

    await job.save();

    res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================
   Get All Jobs
========================= */
router.get("/", async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const filter = search
      ? {
          $or: [
            { title: { $regex: escapeRegex(search), $options: "i" } },
            { company: { $regex: escapeRegex(search), $options: "i" } },
            { location: { $regex: escapeRegex(search), $options: "i" } },
          ],
        }
      : {};

    const jobs = await Job.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({
      message: "Error getting jobs",
    });
  }
});

/* =========================
   Get Job By Id
========================= */
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({
      message: "Error getting job",
    });
  }
});

/* =========================
   Update Job
========================= */
router.put("/:id", authMiddleware, requireRole("company"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job id",
      });
    }

    const {
      title,
      company,
      description,
      location,
      requirements,
    } = req.body;

    const validationErrors = validateJobInput({
      title,
      company,
      description,
      location,
      requirements,
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: validationErrors.join(", "),
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only edit your own jobs",
      });
    }

    job.title = title.trim();
    job.company = company.trim();
    job.description = description.trim();
    job.location = location.trim();
    job.requirements = (requirements || [])
      .map((requirement) => requirement.trim())
      .filter((requirement) => requirement);

    await job.save();

    res.status(200).json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================
   Delete Job
========================= */
router.delete("/:id", authMiddleware, requireRole("company"), async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!job) {
      return res.status(403).json({
        message: "You can only delete your own jobs",
      });
    }

    res.status(200).json({
      message: "Job deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
