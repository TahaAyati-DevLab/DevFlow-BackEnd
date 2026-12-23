const express = require("express")
const router = express.Router()
const controller = require("./project.controller.js")

router.route("/").get(controller.allProject).post(controller.createProject)

module.exports = router