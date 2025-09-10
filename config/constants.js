/**
 * Application constants and configuration
 */

const ALLOWED_MIME_TYPES = {
    "image/jpeg": { extension: ".jpg", format: "jpg" },
    "image/jpg": { extension: ".jpg", format: "jpg" },
    "image/png": { extension: ".png", format: "png" },
    "image/gif": { extension: ".gif", format: "gif" },
};

const HTTP_STATUS = {
    OK: 200,
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
};

const ERROR_MESSAGES = {
    NO_IMAGE_UPLOADED: "Nenhuma imagem foi enviada",
    INVALID_FILE_TYPE: "Tipo de arquivo não permitido. Apenas JPG, PNG e GIF são aceitos",
    IMAGE_NOT_FOUND: "Imagem não encontrada",
    UNSUPPORTED_FORMAT: "Formato de arquivo não suportado",
    SAVE_ERROR: "Erro ao salvar arquivo",
    LOAD_ERROR: "Erro ao carregar imagem",
    NO_URL_PROVIDED: "URL da imagem é obrigatória",
    INVALID_URL: "URL inválida",
    INVALID_IMAGE_URL: "URL deve apontar para uma imagem válida (JPG, PNG ou GIF)",
    DOWNLOAD_ERROR: "Erro ao baixar imagem da URL",
};

const SUCCESS_MESSAGES = {
    IMAGE_SAVED: "Imagem salva com sucesso",
};

const CONFIG = {
    PORT: 3000,
    UPLOAD_LIMIT: "50mb",
    UPLOAD_DIR: "files",
    CACHE_MAX_AGE: 31536000,
};

module.exports = {
    ALLOWED_MIME_TYPES,
    HTTP_STATUS,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    CONFIG,
};
