import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";
import connectDB from "./config/mongodb.js";
import userRoute from "./routes/authRoutes.js"
import userRouter from "./routes/userRoute.js";



const server= express();
const port = process.env.PORT || 4000

connectDB();
const allowedOrigins=["http://localhost:5173"]
server.use(express.json());
server.use(cookieParser());
server.use(cors({origin:allowedOrigins, credentials: true}))
server.get("/",(req, res)=> res.send("Your server is working man"))
server.use("/api/auth",userRoute)
server.use("/api/user",userRouter)

server.listen(port, ()=> console.log(`backend is running on PORT: ${port}`))