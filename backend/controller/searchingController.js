
const Content = require("../models/Content");

exports.getCourses = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: "i" } },
          { course: { $regex: search, $options: "i" } }
        ]
      };
    }

    const courses = await Content.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: courses });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
