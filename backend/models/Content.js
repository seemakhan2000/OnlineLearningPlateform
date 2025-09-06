const mongoose = require("mongoose");

const ContentSchema = new mongoose.Schema(
  {
    title:  { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    type:   { type: String, enum: ["video", "image", "pdf", "file"], default: "file" },
    fileUrl:{ type: String, required: true, trim: true },
downloadCount: { type: Number, default: 0 } 
  },
  { timestamps: true }
);

module.exports = mongoose.model("Content", ContentSchema);
