const projectModel = require("./../../models/Projects.js")
const userModel = require("./../../models/User.js")

exports.allProject = async (req, res, next) => {
    try {
        const projects = await projectModel.find({ user: req.user._id })
        if (!projects) {
            return res.status(404).json({ success: false, message: "Projects not found !!" })
        }
        return res.status(200).json({ success: true, data: projects })
    } catch (err) {
        next(err)
    }
}

exports.createProject = async (req, res, next) => { }

exports.searchUser = async (req, res, next) => {
    try{
        const username = req.params.username;
        const user = await userModel.findOne({ username});
        if(!user){
            return res.status(404).json({ success: false, message: "User not found !!" })
        }
        return res.status(200).json({ success: true, data: user })
    } catch (err) {
        next(err)
    }
}