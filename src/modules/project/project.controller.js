const projectModel = require("./../../models/Projects.js")
const userModel = require("./../../models/User.js")
const path = require("path")
const fs = require("fs")

exports.allProject = async (req, res, next) => {
    try {
        const projects = await projectModel.find({ createdBy: req.user._id })
        if (!projects) {
            return res.status(404).json({ success: false, message: "Projects not found !!" })
        }
        return res.status(200).json({ success: true, data: projects })
    } catch (err) {
        next(err)
    }
}

exports.createProject = async (req, res, next) => {
    try {
        const {
            title,
            description,
            category,
            projectMember } = req.body

        const isProjectExist = await projectModel.findOne({ title, createdBy: req.user._id })
        if (isProjectExist) {
            return res.status(400).json({ success: false, message: "Project already exist !!" })
        }

        const relativePaths = JSON.parse(req.body.relativePaths || "[]")

        if (relativePaths.length !== (req.files || []).length) {
            return res.status(400).json({
                success: false,
                message: "Files and relative paths do not match"
            })
        }

        const files = (req.files || []).map((file, index) => ({
            fileName: file.originalname,
            filePath: file.path,
            relativePath: relativePaths[index],
            fileSize: file.size,
            mimeType: file.mimetype
        }))
        const project = await projectModel.create({
            title,
            description,
            category,
            files,
            createdBy: req.user._id,
            projectMember
        })
        return res.status(201).json({ success: true, data: project })

    } catch (err) {
        next(err)
    }
}

exports.searchUser = async (req, res, next) => {
    try {
        const username = req.params.username;
        const user = await userModel.findOne({ username });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found !!" })
        }
        return res.status(200).json({ success: true, data: user })
    } catch (err) {
        next(err)
    }
}

exports.getProject = async (req, res, next) => {
    try {
        const projectID = req.params.id

        const project = await projectModel.findOne({ _id: projectID, $or: [{ createdBy: req.user._id }, { projectMember: req.user._id }] }).populate("createdBy", "username email").populate("projectMember", "username email").populate("category", "title")

        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found..." })
        }

        return res.status(200).json({ success: true, data: project })

    } catch (err) {
        next(err)
    }
}

exports.ShowFile = async (req, res, next) => {
    try {
        const { projectID, fileID } = req.params

        const project = await projectModel.findOne({
            _id: projectID,
            $or: [
                { createdBy: req.user._id },
                { projectMember: req.user._id }
            ]
        })

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            })
        }

        // Find file inside project
        const file = project.files.id(fileID)

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            })
        }

        // Resolve file path
        const filePath = path.resolve(file.filePath)

        // Check file existence
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "File does not exist on server"
            })
        }

        // Display file in browser
        return res.sendFile(filePath)

    } catch (err) {
        next(err)
    }
}