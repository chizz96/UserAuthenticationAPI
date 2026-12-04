const express = require("express")
require("./database/database")
require("dotenv").config()

const userAuth = require("./routers/userAuth")

const userProfile = require("./routers/useProfile")

const app = express()

app.use(express.json())
app.use(userAuth)
app.use(userProfile)
const port = process.env.PORT

app.listen(port, ()=>{
    console.log(`Server is running on port: ${port}`)
})