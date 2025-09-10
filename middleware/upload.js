const multer = require("multer");
const { CONFIG } = require("../config/constants");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024,
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        if (file.fieldname !== "image") {
            return cb(new Error('Field name must be "image"'), false);
        }
        cb(null, true);
    },
});

module.exports = upload;
