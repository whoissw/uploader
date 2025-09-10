const express = require("express");
const upload = require("../middleware/upload");
const { uploadImage, uploadImageFromUrl, serveImage } = require("../controllers/imageController");

const router = express.Router();

router.post("/upload", upload.single("image"), uploadImage);

// Middleware para processar tanto JSON quanto form-data na rota upload-url
const uploadUrlMiddleware = (req, res, next) => {
    // Se for multipart/form-data, usar multer para processar
    if (req.headers["content-type"]?.includes("multipart/form-data")) {
        upload.none()(req, res, (err) => {
            if (err) return next(err);
            // Converter req.body.url de array para string se necessário
            if (req.body.url && Array.isArray(req.body.url)) {
                req.body.url = req.body.url[0];
            }
            next();
        });
    } else {
        // Se for JSON, continuar normalmente
        next();
    }
};

router.post("/upload-url", uploadUrlMiddleware, uploadImageFromUrl);

router.get("/image/:filename", serveImage);

module.exports = router;
