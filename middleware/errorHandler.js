const multer = require("multer");
const { HTTP_STATUS } = require("../config/constants");

/**
 * Global error handler middleware
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function errorHandler(err, req, res, next) {
    console.error("Error occurred:", {
        message: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString(),
    });

    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: "Arquivo muito grande. Tamanho máximo: 50MB",
            });
        }
        if (err.code === "LIMIT_FILE_COUNT") {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                error: "Muitos arquivos. Envie apenas um arquivo por vez",
            });
        }
    }

    const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = err.message || "Erro interno do servidor";

    res.status(statusCode).json({
        success: false,
        error: message,
    });
}

/**
 * 404 handler middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
function notFoundHandler(req, res) {
    res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: "Endpoint não encontrado",
    });
}

module.exports = {
    errorHandler,
    notFoundHandler,
};
