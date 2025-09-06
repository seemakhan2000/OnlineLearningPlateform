const mongoose = require("mongoose");

const downloadSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  content: { type: mongoose.Schema.Types.ObjectId, ref: "Content" }, 
  downloadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Download", downloadSchema);
