const fs = require("fs");
const path = require("path");
const Content = require("../models/Content");

function detectType(file) {
  const mime = (file.mimetype || "").toLowerCase();
  const ext  = path.extname(file.originalname || "").toLowerCase();

  if (mime.startsWith("image/") || [".jpg", ".jpeg", ".png", ".gif", ".webp"].includes(ext)) {
    return "image";
  }
  if (mime === "application/pdf" || ext === ".pdf") {
    return "pdf";
  }
  if (mime.startsWith("video/") || [".mp4", ".mpeg", ".mov", ".avi", ".mkv", ".webm"].includes(ext)) {
    return "video";
  }
  return "file";
}

function deleteFile(filePath) {
  if (!filePath) return;
  fs.unlink(filePath, (err) => {
    if (err) console.error("Failed to delete file:", filePath, err.message);
  });
}

exports.addContent = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "File is required" });
    }

    const title = (req.body.title || "").trim();
    const course = (req.body.course || "").trim();
    if (!title || !course) {
      deleteFile(req.file.path);
      return res.status(400).json({ success: false, message: "Title and course are required" });
    }

    const base = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
    const fileUrl = `${base}/uploads/${req.file.filename}`;
    const type = detectType(req.file);

    const newContent = await Content.create({ title, course, type, fileUrl });
    return res.json({ success: true, message: "Content uploaded successfully", content: newContent });
  } catch (err) {
    if (req.file && req.file.path) deleteFile(req.file.path);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};


exports.getContents = async (req, res) => {
  try {
    const contents = await Content.find().sort({ createdAt: -1 });
    res.json({ success: true, data: contents });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.deleteContent = async (req, res) => {
  try {
    const { id } = req.params;

    const content = await Content.findByIdAndDelete(id);
    if (!content) {
      return res.status(404).json({ success: false, message: "Content not found" });
    }

    res.json({ success: true, message: "Content deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting content" });
  }
};

exports.updateContent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, course } = req.body;

    let content = await Content.findById(id);
    if (!content) {
      return res.status(404).json({ success: false, message: "Content not found" });
    }

    const updatedData = {};
    if (title) updatedData.title = title.trim();
    if (course) updatedData.course = course.trim();

    if (req.file) {
      if (content.fileUrl) {
        try {
          const filename = content.fileUrl.split("/uploads/")[1]; // sirf filename nikal liya
          if (filename) {
            const oldPath = path.join(__dirname, "..", "uploads", filename);
            deleteFile(oldPath);
          }
        } catch (e) {
          console.error("Error resolving old file path:", e.message);
        }
      }

      const base = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
      updatedData.fileUrl = `${base}/uploads/${req.file.filename}`;
      updatedData.type = detectType(req.file);
    }
    content = await Content.findByIdAndUpdate(id, updatedData, { new: true });
    res.json({ success: true, message: "Content updated", data: content });
  } catch (error) {
    console.error("Update error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
