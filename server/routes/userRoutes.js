const express = require("express");
const User = require("../models/User");
const Application = require("../models/Application");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/* =========================
   Get Current User
========================= */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================
   Update Current User
========================= */
router.put("/me", authMiddleware, async (req, res) => {
  try {
    const {
      name,
      bio,
      skills,
      city,
      phone,
      experience,
      education,
      profilePicture,
      website,
    } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        name,
        bio,
        skills,
        city,
        phone,
        experience,
        education,
        profilePicture,
        website,
      },
      {
        new: true,
      }
    ).select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

const Job = require("../models/Job");

/* =========================
   Get All Companies
========================= */
router.get("/companies", async (req, res) => {
  try {
    const companies = await User.find({ role: "company" }).select("-password");
    res.status(200).json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Get Company Public Profile
========================= */
router.get("/companies/:id", async (req, res) => {
  try {
    const company = await User.findOne({ _id: req.params.id, role: "company" }).select("-password");
    if (!company) {
      return res.status(404).json({ message: "Entreprise introuvable" });
    }

    const companyJobs = await Job.find({ createdBy: company._id });

    res.status(200).json({
      company,
      jobs: companyJobs,
      jobsCount: companyJobs.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Get All Candidates
========================= */
router.get("/candidates", async (req, res) => {
  try {
    const candidates = await User.find({ role: "candidate" })
      .select("-password")
      .populate("ratings.company", "name");

    const candidatesWithCv = await Promise.all(
      candidates.map(async (candidate) => {
        const app = await Application.findOne({ user: candidate._id, "cv.path": { $ne: "" } });
        return {
          ...candidate.toObject(),
          cvPath: app ? app.cv.path : null,
          isCvAvailable: !!app,
        };
      })
    );

    res.status(200).json(candidatesWithCv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Rate a Candidate
========================= */
router.post("/candidates/:id/rate", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({ message: "Seules les entreprises peuvent évaluer les candidats" });
    }

    const { stars, comment } = req.body;
    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ message: "La note doit être comprise entre 1 et 5" });
    }

    const candidate = await User.findOne({ _id: req.params.id, role: "candidate" });
    if (!candidate) {
      return res.status(404).json({ message: "Candidat introuvable" });
    }

    // Check if company already rated this candidate in candidate.ratings array
    const existingRatingIndex = candidate.ratings.findIndex(
      (r) => String(r.company) === String(req.user.id)
    );

    // Enforce rating once only
    if (existingRatingIndex >= 0) {
      return res.status(400).json({ message: "Vous avez déjà évalué ce candidat" });
    }

    const Rating = require("../models/Rating");
    // Double check Rating collection
    const existingRatingDoc = await Rating.findOne({ company: req.user.id, candidate: candidate._id });
    if (existingRatingDoc) {
      return res.status(400).json({ message: "Vous avez déjà évalué ce candidat" });
    }

    // Save in Rating collection
    const ratingDoc = new Rating({
      stars: Number(stars),
      company: req.user.id,
      candidate: candidate._id,
      comment: comment || "",
    });
    await ratingDoc.save();

    // Push to candidate.ratings array
    candidate.ratings.push({
      company: req.user.id,
      stars: Number(stars),
      comment: comment || "",
    });

    await candidate.save();

    res.status(200).json({
      message: "Évaluation enregistrée avec succès",
      ratings: candidate.ratings,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Get User Stats
========================= */
router.get("/me/stats", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const Post = require("../models/Post");
    const Job = require("../models/Job");
    const Application = require("../models/Application");

    const postsCount = await Post.countDocuments({ author: userId });
    
    let applicationsCount = 0;
    let averageRating = 0;
    let ratingsCount = 0;

    if (req.user.role === "candidate") {
      applicationsCount = await Application.countDocuments({ user: userId });
      const candidateDoc = await User.findById(userId);
      if (candidateDoc && candidateDoc.ratings && candidateDoc.ratings.length > 0) {
        const sum = candidateDoc.ratings.reduce((acc, r) => acc + r.stars, 0);
        averageRating = Number((sum / candidateDoc.ratings.length).toFixed(1));
        ratingsCount = candidateDoc.ratings.length;
      }
    } else {
      // For recruiter, jobs count and applications received count
      const jobs = await Job.find({ createdBy: userId });
      const jobIds = jobs.map((j) => j._id);
      applicationsCount = await Application.countDocuments({ job: { $in: jobIds } });
    }

    res.status(200).json({
      postsCount,
      applicationsCount,
      averageRating,
      ratingsCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Get Featured Companies
========================= */
router.get("/featured-companies", async (req, res) => {
  try {
    const Job = require("../models/Job");
    const activeJobs = await Job.find({});
    
    const companyJobCounts = {};
    activeJobs.forEach((job) => {
      if (job.createdBy) {
        const compId = job.createdBy.toString();
        companyJobCounts[compId] = (companyJobCounts[compId] || 0) + 1;
      }
    });

    const companies = await User.find({ role: "company" }).select("-password");
    
    const featured = companies.map((comp) => {
      return {
        ...comp.toObject(),
        jobsCount: companyJobCounts[comp._id.toString()] || 0,
      };
    });

    // Sort by jobsCount descending
    featured.sort((a, b) => b.jobsCount - a.jobsCount);

    res.status(200).json(featured);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Get Candidate Public Profile
========================= */
router.get("/candidates/:id", authMiddleware, async (req, res) => {
  try {
    // Only allow recruiters to see public profile
    if (req.user.role !== "company") {
      return res.status(403).json({ message: "Accès réservé aux entreprises" });
    }

    const candidate = await User.findOne({ _id: req.params.id, role: "candidate" })
      .select("-password")
      .populate("ratings.company", "name profilePicture");

    if (!candidate) {
      return res.status(404).json({ message: "Candidat introuvable" });
    }

    // Get posts by candidate
    const Post = require("../models/Post");
    const posts = await Post.find({ author: candidate._id })
      .populate("author", "name role city bio profilePicture")
      .sort({ createdAt: -1 });

    // Check if CV is available
    const app = await Application.findOne({ user: candidate._id, "cv.path": { $ne: "" } });

    res.status(200).json({
      candidate: {
        ...candidate.toObject(),
        cvPath: app ? app.cv.path : null,
        isCvAvailable: !!app,
      },
      posts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;