/**
 * File utility functions
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { ALLOWED_MIME_TYPES, CONFIG } = require("../config/constants");

/**
 * Generates a unique filename with proper extension
 * @param {string} mimetype - The MIME type of the file
 * @returns {Object} Object containing id, filename, and format
 * @throws {Error} If mimetype is not supported
 */
function generateUniqueFilename(mimetype) {
    const fileInfo = ALLOWED_MIME_TYPES[mimetype];

    if (!fileInfo) {
        throw new Error(`Unsupported MIME type: ${mimetype}`);
    }

    const uniqueId = crypto.randomUUID();
    const filename = uniqueId + fileInfo.extension;

    return {
        id: uniqueId,
        filename,
        format: fileInfo.format,
    };
}

/**
 * Validates if the file type is allowed
 * @param {string} mimetype - The MIME type to validate
 * @returns {boolean} True if allowed, false otherwise
 */
function isValidFileType(mimetype) {
    return Object.prototype.hasOwnProperty.call(ALLOWED_MIME_TYPES, mimetype);
}

/**
 * Ensures the upload directory exists
 * @param {string} dirPath - Directory path to create
 */
function ensureUploadDirectory(dirPath = CONFIG.UPLOAD_DIR) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

/**
 * Saves file buffer to disk
 * @param {string} filename - Name of the file
 * @param {Buffer} buffer - File buffer
 * @param {string} uploadDir - Upload directory
 * @returns {Promise<void>}
 */
async function saveFile(filename, buffer, uploadDir = CONFIG.UPLOAD_DIR) {
    ensureUploadDirectory(uploadDir);
    const filePath = path.join(uploadDir, filename);

    return new Promise((resolve, reject) => {
        fs.writeFile(filePath, buffer, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve();
            }
        });
    });
}

/**
 * Checks if file exists
 * @param {string} filename - Name of the file
 * @param {string} uploadDir - Upload directory
 * @returns {boolean} True if file exists
 */
function fileExists(filename, uploadDir = CONFIG.UPLOAD_DIR) {
    const filePath = path.join(process.cwd(), uploadDir, filename);
    return fs.existsSync(filePath);
}

/**
 * Gets file path
 * @param {string} filename - Name of the file
 * @param {string} uploadDir - Upload directory
 * @returns {string} Full file path
 */
function getFilePath(filename, uploadDir = CONFIG.UPLOAD_DIR) {
    return path.join(process.cwd(), uploadDir, filename);
}

/**
 * Gets content type from file extension
 * @param {string} filename - Name of the file
 * @returns {string|null} Content type or null if unsupported
 */
function getContentType(filename) {
    const ext = path.extname(filename).toLowerCase();

    for (const [mimetype, info] of Object.entries(ALLOWED_MIME_TYPES)) {
        if (info.extension === ext) {
            return mimetype;
        }
    }

    return null;
}

module.exports = {
    generateUniqueFilename,
    isValidFileType,
    ensureUploadDirectory,
    saveFile,
    fileExists,
    getFilePath,
    getContentType,
};
