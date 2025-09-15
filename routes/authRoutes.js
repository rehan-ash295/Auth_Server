import express from "express";
import { register , login, logout, sendVerifyOtp, verifyEmail, isAuthenticated, resetPassword, sendResetOtp} from "../controllers/authController.js";
import userAuth from "../middleware/userAuth.js";

let userRoute= express.Router();

userRoute.post("/register",register);
userRoute.post("/login",login);
userRoute.post("/logout",logout);
userRoute.post("/send-verify-otp",userAuth, sendVerifyOtp);
userRoute.post("/verify-Account",userAuth, verifyEmail);
userRoute.get("/is-auth",userAuth, isAuthenticated);
userRoute.post("/set-reset-otp", sendResetOtp);
userRoute.post("/reset-password", resetPassword);

export default userRoute;