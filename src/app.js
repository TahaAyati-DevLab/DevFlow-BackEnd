const express = require("express")
const app = express()
const cors = require("cors")
const cookieParser = require("cookie-parser")
const { setHeaders } = require("./middlewares/setHeaders.js")

const authRouter = require("./modules/auth/auth.route.js")
const dashboardRouter = require("./modules/dashboard/dashboard.route.js")
const categoryRouter = require("./modules/category/category.route.js")
const taskRouter = require("./modules/task/task.route.js")
const projectRouter = require("./modules/project/project.route.js")

// Body Parsers
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ limit: "50mb", extended: true }))
app.use(cookieParser())
app.use(cors({
    origin: "http://localhost:5174",
    credentials: true
}

))
app.use(setHeaders)


// Routers
app.use("/api/auth", authRouter)
app.use("/api/dashboard", dashboardRouter)
app.use("/api/category",categoryRouter)
app.use("/api/task",taskRouter)
app.use("/api/project",projectRouter)

// Catch-all 404 handler for undefined routes or unsupported HTTP methods
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Page not found. Please check the path or method.",
    })
})

module.exports = app