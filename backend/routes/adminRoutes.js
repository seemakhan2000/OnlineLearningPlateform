
const express = require("express");
const router = express.Router();
const adminController = require("../controller/authControllers");
const userDashboardCtrl = require("../controller/userDashboardController");

router.post("/login", adminController.adminLogin);
router.get("/full-dashboard", userDashboardCtrl.getFullDashboard);
router.delete("/content/:id", userDashboardCtrl.deleteContent);

module.exports = router;
