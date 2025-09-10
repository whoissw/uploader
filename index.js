const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");

const { CONFIG } = require("./config/constants");
const imageRoutes = require("./routes/imageRoutes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const { ensureUploadDirectory } = require("./utils/fileUtils");

const app = express();

app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);
app.use(cors());
app.use(compression());

app.use(express.json({ limit: CONFIG.UPLOAD_LIMIT }));
app.use(
    express.urlencoded({
        limit: CONFIG.UPLOAD_LIMIT,
        extended: true,
    })
);

ensureUploadDirectory();

app.use("/", imageRoutes);

app.use(notFoundHandler);

app.use(errorHandler);

const server = app.listen(CONFIG.PORT, () => {
    console.log(`Image Upload Service running on port ${CONFIG.PORT}`);
});

process.on("SIGTERM", () => {
    console.log("SIGTERM received, shutting down gracefully");
    server.close(() => {
        console.log("Process terminated");
        process.exit(0);
    });
});

module.exports = app;
