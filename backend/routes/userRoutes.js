const express = require("express");
const router = express.Router();
const { registerUser, loginUser } = require("../controller/userConttroller");
const userDashboardCtrl = require("../controller/userDashboardController");
const authMiddleware = require("../middlewares/authMiddleware");


router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", authMiddleware, userDashboardCtrl.getProfile);
router.get("/downloads", authMiddleware, userDashboardCtrl.getDownloads);
router.post("/downloads", authMiddleware, userDashboardCtrl.addDownload);
router.get("/courses", authMiddleware, userDashboardCtrl.getEnrolledCourses);

module.exports = router;
