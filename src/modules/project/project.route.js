const express = require("express")
const router = express.Router()
const controller = require("./project.controller.js")
const auth = require("./../../middlewares/auth.js")
const { multerStorage } = require("../utils/multer");

const upload = multerStorage(
    "uploads/projects",
    allowedTypes
);


router.route("/").get(auth, controller.allProject).post(auth, upload.array("files", 10), controller.createProject)

module.exports = router