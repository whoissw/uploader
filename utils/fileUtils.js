/**
 * File utility functions
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const axios = require("axios");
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

/**
 * Validates if URL has valid image extension
 * @param {string} url - URL to validate
 * @returns {boolean} True if URL has valid image extension
 */
function isValidImageUrl(url) {
    try {
        const urlObj = new URL(url);
        const pathname = urlObj.pathname.toLowerCase();
        const validExtensions = [".jpg", ".jpeg", ".png", ".gif"];
        return validExtensions.some((ext) => pathname.endsWith(ext));
    } catch {
        return false;
    }
}

/**
 * Downloads image from URL
 * @param {string} url - Image URL
 * @returns {Promise<{buffer: Buffer, mimetype: string, size: number}>}
 */
async function downloadImageFromUrl(url) {
    try {
        const response = await axios({
            method: "GET",
            url: url,
            responseType: "arraybuffer",
            timeout: 30000,
            maxContentLength: 50 * 1024 * 1024, // 50MB limit
            headers: {
                "User-Agent": "Image-Upload-Service/1.0",
            },
        });

        const buffer = Buffer.from(response.data);
        const contentType = response.headers["content-type"] || "";

        let validContentType = contentType;

        if (!isValidFileType(contentType)) {
            const urlObj = new URL(url);
            const pathname = urlObj.pathname.toLowerCase();

            if (pathname.endsWith(".jpg") || pathname.endsWith(".jpeg")) {
                validContentType = "image/jpeg";
            } else if (pathname.endsWith(".png")) {
                validContentType = "image/png";
            } else if (pathname.endsWith(".gif")) {
                validContentType = "image/gif";
            } else {
                throw new Error(`Tipo de conteúdo inválido: ${contentType}. URL deve retornar uma imagem válida.`);
            }
        }

        return {
            buffer,
            mimetype: validContentType,
            size: buffer.length,
        };
    } catch (error) {
        if (error.code === "ECONNABORTED") {
            throw new Error("Timeout ao baixar imagem da URL");
        }
        if (error.response?.status === 404) {
            throw new Error("Imagem não encontrada na URL");
        }
        if (error.response?.status >= 400) {
            throw new Error("Erro ao acessar a URL da imagem");
        }
        throw new Error(`Erro ao baixar imagem: ${error.message}`);
    }
}

/**
 * Validates and normalizes URL
 * @param {string} url - URL to validate
 * @returns {string} Normalized URL
 * @throws {Error} If URL is invalid
 */
function validateAndNormalizeUrl(url) {
    if (!url || typeof url !== "string") {
        throw new Error("URL é obrigatória");
    }

    // Add protocol if missing
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
        url = "https://" + url;
    }

    try {
        const urlObj = new URL(url);

        // Only allow http and https
        if (!["http:", "https:"].includes(urlObj.protocol)) {
            throw new Error("Apenas URLs HTTP e HTTPS são permitidas");
        }

        return urlObj.toString();
    } catch {
        throw new Error("URL inválida");
    }
}

module.exports = {
    generateUniqueFilename,
    isValidFileType,
    ensureUploadDirectory,
    saveFile,
    fileExists,
    getFilePath,
    getContentType,
    isValidImageUrl,
    downloadImageFromUrl,
    validateAndNormalizeUrl,
};
