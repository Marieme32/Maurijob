const multer = require("multer");
const path = require("path");
const fs = require("fs");
const express = require("express");
const Application = require("../models/Application");
const Job = require("../models/Job");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const CV_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "cv");
const MAX_CV_SIZE = 2 * 1024 * 1024;

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  next();
};

const ensureUploadDir = () => {
  if (!fs.existsSync(CV_UPLOAD_DIR)) {
    fs.mkdirSync(CV_UPLOAD_DIR, { recursive: true });
  }
};

/* =========================
   Apply to a Job
========================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureUploadDir();
    cb(null, CV_UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const safeName = file.originalname
      .replace(path.extname(file.originalname), "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 40);

    cb(
      null,
      `${req.user.id}-${Date.now()}-${safeName}.pdf`
    );
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_CV_SIZE,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF CV files are allowed"));
    }

    cb(null, true);
  },
});
router.post(
  "/:jobId",
  authMiddleware,
  requireRole("candidate"),
  upload.single("cv"),
  async (req, res) => {
    try {
      const { jobId } = req.params;

      const job = await Job.findById(jobId);

      if (!job) {
        return res.status(404).json({
          message: "Job not found",
        });
      }
      if (new Date(job.endDate) < new Date()) {
  return res.status(400).json({
    message: "Cette offre est fermée",
  });
}

      const existingApplication = await Application.findOne({
        user: req.user.id,
        job: jobId,
      });

      if (existingApplication) {
        return res.status(400).json({
          message: "You already applied to this job",
        });
      }

      const application = new Application({
        user: req.user.id,
        job: jobId,
        cv: req.file
          ? {
              path: req.file.path,
              originalName: req.file.originalname,
              mimeType: req.file.mimetype,
              size: req.file.size,
            }
          : undefined,
      });

      await application.save();

      res.status(201).json({
        message: "Application submitted successfully",
        application,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);
/* =========================
   Current User Applications
========================= */
router.get("/my-applications", authMiddleware, async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user.id,
    })
      .populate("job")
      .populate("user", "name email");

    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================
   Get Applicants By Job
========================= */
router.get("/job/:jobId", authMiddleware, requireRole("company"), async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      createdBy: req.user.id,
    });

    if (!job) {
      return res.status(403).json({
        message: "You can only view applicants for your own jobs",
      });
    }

    const applications = await Application.find({
      job: req.params.jobId,
    })
      .populate("user", "name email bio skills city phone profilePicture")
      .populate("job");

    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================
   Update Application Status
========================= */
router.put("/:applicationId/status", authMiddleware, requireRole("company"), async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid application status",
      });
    }

    const existingApplication = await Application.findById(
      req.params.applicationId
    ).populate("job");

    if (!existingApplication) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (existingApplication.job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only manage applications for your own jobs",
      });
    }

    existingApplication.status = status;
    const application = await existingApplication.save();

    res.status(200).json({
      message: "Status updated successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================
   Download Applicant CV
========================= */
router.get("/:applicationId/cv", authMiddleware, requireRole("company"), async (req, res) => {
  try {
    const application = await Application.findById(
      req.params.applicationId
    ).populate("job");

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only view CVs for your own jobs",
      });
    }

    if (!application.cv?.path || !fs.existsSync(application.cv.path)) {
      return res.status(404).json({
        message: "CV not found",
      });
    }

    res.download(
      application.cv.path,
      application.cv.originalName || "candidate-cv.pdf"
    );
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================
   Download Candidate CV by User ID
========================= */
router.get("/cv-by-user/:userId", authMiddleware, requireRole("company"), async (req, res) => {
  try {
    const application = await Application.findOne({ user: req.params.userId, "cv.path": { $ne: "" } });
    if (!application) {
      return res.status(404).json({ message: "CV introuvable pour ce candidat" });
    }

    if (!application.cv?.path || !fs.existsSync(application.cv.path)) {
      return res.status(404).json({ message: "Fichier CV introuvable" });
    }

    res.download(
      application.cv.path,
      application.cv.originalName || "candidate-cv.pdf"
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "CV file must be 2MB or smaller",
      });
    }

    return res.status(400).json({
      message: error.message,
    });
  }

  if (error.message === "Only PDF CV files are allowed") {
    return res.status(400).json({
      message: error.message,
    });
  }

  next(error);
});

module.exports = router;
