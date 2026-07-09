const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema(
  {
    stars: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    comment: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Enforce that a company can only rate a candidate once
ratingSchema.index({ company: 1, candidate: 1 }, { unique: true });

module.exports = mongoose.model("Rating", ratingSchema);
