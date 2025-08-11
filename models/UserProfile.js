// const mongoose = require("mongoose");

// const projectSchema = new mongoose.Schema({
//   title: String,
//   description: String,
//   link: String
// });

// const userProfileSchema = new mongoose.Schema({
//   name: String,
//   email: String,
//   skills: [String],
//   projects: [projectSchema],
//   github: String,
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
// });

// module.exports = mongoose.model("UserProfile", userProfileSchema);
const mongoose = require("mongoose");

const UserProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  bio: { type: String, default: "" },
  skills: { type: [String], default: [] },
  projects: [
    {
      title: { type: String },
      description: { type: String },
      link: { type: String }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("UserProfile", UserProfileSchema);
