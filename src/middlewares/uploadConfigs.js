const multer = require("multer");
const fs = require("fs");
const path = require("path");

exports.allowedTypes = /\.(jpg|jpeg|png|webp|gif|pdf|txt|md|doc|docx|xls|xlsx|ppt|pptx|csv|zip|rar|7z|json|xml|js|jsx|ts|tsx|html|css|py|java|sql|mp3|wav|mp4|webm|mov)$/i;

exports.multerStorage = (destination, allowedTypes = null) => {

    if (!fs.existsSync(destination)) {
        fs.mkdirSync(destination, { recursive: true });
    }

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, destination);
        },

        filename: function (req, file, cb) {
            const unique = Date.now() + "-" + Math.floor(Math.random() * 1E9);
            const ext = path.extname(file.originalname);

            cb(null, `${unique}${ext}`);
        }
    });

    const fileFilter = function (req, file, cb) {
        const extension = path.extname(file.originalname);

        if (allowedTypes && !allowedTypes.test(extension)) {
            return cb(new Error("Invalid file type"));
        }

        cb(null, true);
    };

    return multer({
        storage,
        limits: {
            fileSize: 50 * 1024 * 1024
        },
        fileFilter
    });
};