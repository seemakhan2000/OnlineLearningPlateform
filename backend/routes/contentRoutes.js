const express = require("express");
const router = express.Router();
const contentCtrl = require("../controller/contentController");
const upload = require("../middlewares/upload"); 

router.post("/add", upload.single("file"), contentCtrl.addContent);
router.get("/", contentCtrl.getContents);
router.put("/:id", upload.single("file"), contentCtrl.updateContent);
router.delete("/:id", contentCtrl.deleteContent);


module.exports = router;
