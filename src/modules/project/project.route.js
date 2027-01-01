const express = require("express")
const router = express.Router()
const controller = require("./project.controller.js")
const auth = require("./../../middlewares/auth.js")
const { multerStorage, allowedTypes } = require("../../middlewares/uploadConfigs.js");

const upload = multerStorage(
    "uploads/projects",
    allowedTypes
);


router.route("/").get(auth, controller.allProject).post(auth, upload.array("files", 120), controller.createProject)

router.get("/searchuser/:username",auth,controller.searchUser)
router.get("/:id",auth,controller.getProject)

router.get("/:projectID/files/:fileID", auth, controller.ShowFile)

module.exports = router