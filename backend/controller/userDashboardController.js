const User = require("../models/User");
const Download = require("../models/Download");
const Content = require("../models/Content");




exports.getFullDashboard = async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    const contentsCount = await Content.countDocuments();
    const downloadsCount = await Download.countDocuments();

    const userStats = {};

    const downloads = await Download.find()
      .populate("user", "name email")
      .populate("content", "title");

    downloads.forEach(d => {
      if (!d.user || !d.content) return;
      const userId = d.user._id.toString();
      if (!userStats[userId]) {
        userStats[userId] = {
          name: d.user.name,
          email: d.user.email,
          downloads: []
        };
      }
      userStats[userId].downloads.push(d.content.title);
    });

    const contents = await Content.find()
      .select("title course type downloadCount");

    res.json({
      success: true,
      stats: {
        usersCount,
        contentsCount,
        downloadsCount
      },
      users: Object.values(userStats),
      contents  
    });

  } catch (err) {
    console.error("❌ getFullDashboard error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};


exports.getDownloads = async (req, res) => {
  try {
    const downloads = await Download.find({ user: req.user.id }).populate("content");
    res.json(downloads);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

exports.getEnrolledCourses = async (req, res) => {
  try {
    console.log("REQ.USER:", req.user);
    const user = await User.findById(req.user?.id).populate("enrolledCourses");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user.enrolledCourses || []);
  } catch (err) {
    console.error("❌ getEnrolledCourses error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};


exports.addDownload = async (req, res) => {
  try {
    const { contentId } = req.body;

    if (!contentId) {
      return res.status(400).json({ success: false, message: "Content ID is required" });
    }

    const download = new Download({
  user: req.user.id,
  content: contentId  
});
await download.save();
    
    const updatedContent = await Content.findByIdAndUpdate(
      contentId,
      { $inc: { downloadCount: 1 } },
      { new: true }
    );

    res.json({ success: true, download, downloadCount: updatedContent.downloadCount });
  } catch (err) {
    console.error("❌ addDownload error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getCourses = async (req, res) => {
  try {
    const courses = await Content.find()
      .select("title course type fileUrl createdAt downloadCount"); 

    res.json({ success: true, data: courses });
  } catch (err) {
    console.error("❌ getCourses error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getContents = async (req, res) => {
  try {
    const contents = await Content.find()
      .select("title course type fileUrl createdAt downloadCount"); 

    res.json({ success: true, data: contents });
  } catch (err) {
    console.error("❌ getContents error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteContent = async (req, res) => {
  try {
    const { id } = req.params;
    await Content.findByIdAndDelete(id);
    await Download.deleteMany({ content: id });

    res.json({ success: true, message: "Content deleted successfully" });
  } catch (err) {
    console.error("❌ deleteContent error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};