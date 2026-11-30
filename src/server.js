import express from 'express'

const server = express()

server.get("/api/health", (req, res, next) => {
    res.status(200).json({status: "OK"})
})

server.listen(3000, () => {
    console.log("Server Running At: http://localhost:3000")
})