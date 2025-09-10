const express = require("express");
const upload = require("../middleware/upload");
const { uploadImage, serveImage } = require("../controllers/imageController");

const router = express.Router();

router.post("/upload", upload.single("image"), uploadImage);

router.get("/image/:filename", serveImage);

module.exports = router;
