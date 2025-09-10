const fs = require("fs");
const { HTTP_STATUS, ERROR_MESSAGES, SUCCESS_MESSAGES } = require("../config/constants");
const {
    generateUniqueFilename,
    isValidFileType,
    saveFile,
    fileExists,
    getFilePath,
    getContentType,
    isValidImageUrl,
    downloadImageFromUrl,
    validateAndNormalizeUrl,
} = require("../utils/fileUtils");

/**
 * Handles image upload
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function uploadImage(req, res, next) {
    try {
        const imageFile = req.file;

        if (!imageFile) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: ERROR_MESSAGES.NO_IMAGE_UPLOADED,
            });
        }

        if (!isValidFileType(imageFile.mimetype)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: ERROR_MESSAGES.INVALID_FILE_TYPE,
            });
        }

        const { id, filename, format } = generateUniqueFilename(imageFile.mimetype);

        await saveFile(filename, imageFile.buffer);

        res.status(HTTP_STATUS.OK).json({
            success: true,
            message: SUCCESS_MESSAGES.IMAGE_SAVED,
            data: {
                id,
                filename,
                format,
                size: imageFile.buffer.length,
                mimetype: imageFile.mimetype,
                uploadedAt: new Date().toISOString(),
            },
        });
    } catch (error) {
        error.message = ERROR_MESSAGES.SAVE_ERROR;
        next(error);
    }
}

/**
 * Serves uploaded images
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function serveImage(req, res, next) {
    try {
        const { filename } = req.params;

        if (!filename || !/^[a-f0-9-]+\.(jpg|jpeg|png|gif)$/i.test(filename)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: "Nome de arquivo inválido",
            });
        }

        if (!fileExists(filename)) {
            return res.status(HTTP_STATUS.NOT_FOUND).json({
                success: false,
                error: ERROR_MESSAGES.IMAGE_NOT_FOUND,
            });
        }

        const contentType = getContentType(filename);
        if (!contentType) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: ERROR_MESSAGES.UNSUPPORTED_FORMAT,
            });
        }

        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        res.setHeader("ETag", filename);

        if (req.headers["if-none-match"] === filename) {
            return res.status(304).end();
        }

        const filePath = getFilePath(filename);
        const fileStream = fs.createReadStream(filePath);

        fileStream.on("error", (error) => {
            console.error("File stream error:", error);
            if (!res.headersSent) {
                res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
                    success: false,
                    error: ERROR_MESSAGES.LOAD_ERROR,
                });
            }
        });

        fileStream.pipe(res);
    } catch (error) {
        error.message = ERROR_MESSAGES.LOAD_ERROR;
        next(error);
    }
}

/**
 * Handles image upload from URL
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function uploadImageFromUrl(req, res, next) {
    try {
        // Check if body exists
        if (!req.body) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: "Corpo da requisição não encontrado. Certifique-se de enviar JSON com Content-Type: application/json",
            });
        }

        const { url } = req.body;

        // Validate URL presence
        if (!url) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: ERROR_MESSAGES.NO_URL_PROVIDED,
            });
        }

        // Validate and normalize URL
        let normalizedUrl;
        try {
            normalizedUrl = validateAndNormalizeUrl(url);
        } catch (error) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: error.message,
            });
        }

        // Check if URL has valid image extension
        if (!isValidImageUrl(normalizedUrl)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: ERROR_MESSAGES.INVALID_IMAGE_URL,
            });
        }

        // Download image from URL
        let imageData;
        try {
            imageData = await downloadImageFromUrl(normalizedUrl);
        } catch (error) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: error.message,
            });
        }

        // Generate unique filename
        const { id, filename, format } = generateUniqueFilename(imageData.mimetype);

        // Save file
        await saveFile(filename, imageData.buffer);

        res.status(HTTP_STATUS.OK).json({
            success: true,
            message: SUCCESS_MESSAGES.IMAGE_SAVED,
            data: {
                id,
                filename,
                format,
                size: imageData.size,
                mimetype: imageData.mimetype,
                originalUrl: normalizedUrl,
                uploadedAt: new Date().toISOString(),
            },
        });
    } catch (error) {
        console.log("Unexpected error in uploadImageFromUrl:", error);
        next(error);
    }
}

module.exports = {
    uploadImage,
    uploadImageFromUrl,
    serveImage,
};
