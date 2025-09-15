import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import UserModel from "../models/UserModal.js";
import transporter from "../config/nodemailer.js"
import {EMAIL_TEMPELATE, PASSWORD_RESET_TEMPLATE} from "../config/emailTemplate.js"



export const register = async (req, res) => {

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.json({ success: false, message: "missing details" })
    }

    try {
        const existingUser = await UserModel.findOne({ email })
        if (existingUser) {
            return res.json({ success: false, message: "user already exists" })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = new UserModel({ name, email, password: hashedPassword })
        await user.save();

        const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: '7d' });
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV == "Production",
            sameSite: process.env.NODE_ENV == "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: "welcome to GreatStack",
            text: `welcome to GreatStack, your account has been created with ${email}`
        }

        await transporter.sendMail(mailOptions)

        return res.json({ success: true, message: "you are registerd " })

    } catch (error) {

        res.json({ success: false, message: error.message })

    }

}

export const login = async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({ success: false, message: "missing details" })
    }

    try {

        const user = await UserModel.findOne({ email: email });
        if (!user) {
            return res.json({ success: false, message: "sorry no email found" })
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {

            return res.json({ success: false, message: "sorry Password is incorrect" })

        }

        const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: '7d' });
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV == "Production",
            sameSite: process.env.NODE_ENV == "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({ success: true, message: "log in success" });

    } catch (error) {
        return res.json({ success: false, message: error.message })

    }


}

export const logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV == "Production",
            sameSite: process.env.NODE_ENV == "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000

        })

        return res.json({ success: true, message: "log out success" });

    } catch (error) {

        return res.json({ success: false, message: error.message })

    }
}

export const sendVerifyOtp = async (req, res) => {

    const user_Id = req.user?.id;
    const user = await UserModel.findById(user_Id);
    if (user.isAccountVerified) {
        return res.json({ success: true, message: "Accoun is already verified" });

    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;
    await user.save();
    const mailOptions = {
        from: process.env.SENDER_EMAIL,
        to: user.email,
        subject: "Account Verification OTP",
        // text: `Your OTP is  ${otp}. Verify your account using this OTP`
        html: EMAIL_TEMPELATE.replace("{{otp}}",otp).replace("{{email}}",user.email)
    }

    await transporter.sendMail(mailOptions);
    return res.json({ success: true, message: "Accoun is already verified" });


}

export const verifyEmail = async (req, res) => {
    const {  otp } = req.body;
    const user_Id = req.user?.id;

    if (!user_Id || !otp) {
        return res.json({ success: false, message: "Missing details" });

    }

    try {

        const user = await UserModel.findById(user_Id);
        if (!user) {

            return res.json({ success: false, message: "User not found" });

        }

        if (user.verifyOtp === "" || user.verifyOtp !== otp) {

            return res.json({ success: false, message: "Invalid OTP details" });

        }

        if (user.verifyOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: "OTP expired" });
        }

        user.isAccountVerified = true;
        user.verifyOtp = "";
        user.verifyOtpExpireAt = 0;

        await user.save();

        return res.json({ success: true, message: "Email verified successfully" });

    } catch (error) {

        return res.json({ success: false, message: error.message });

    }


}

export const isAuthenticated = async (req, res) => {
    try {

        return res.json({ success: true, message: "User is Authenicated" });


    } catch (error) {

        return res.json({ success: false, message: error.message });

    }
}

export const sendResetOtp = async (req, res) => {

    const { email } = req.body;

    if (!email) {

        return res.json({ success: false, message: "kindly enter email" });

    }

    try {

        const user = await UserModel.findOne({ email })
        if (!user) {

            return res.json({ success: false, message: "user not found" });

        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.resetOtp = otp;
        user.resetOtpExpiresAt = Date.now() + 15 * 60 * 1000;
         await user.save();
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Password Reset OTP",
            // text: `Your OTP for resetting password is   ${otp}. using this OTP to Reset your password`
            html: PASSWORD_RESET_TEMPLATE.replace("{{otp}}",otp).replace("{{email}}",user.email)
        }

        await transporter.sendMail(mailOptions);
        return res.json({ success: true, message: "otp sent your email" });


    } catch (error) {

        return res.json({ success: false, message: error.message });

    }

}

export const resetPassword= async(req, res)=>{
    const {email, otp, newPassword}= req.body
    if(!email || !otp || !newPassword ){

        return res.json({ success: false, message: "please provide required details" });

    }

    try {

        const user= await UserModel.findOne({email});
        if(!user){

            return res.json({ success: false, message: "user not found" });

        }

         if(user.resetOtp=== "" || user.resetOtp !== otp ){
             return res.json({ success: false, message: "Invalid otp" });

         }

        if(user.resetOtpExpiresAt< Date.now()){
            return res.json({ success: false, message: "OTP expired , kindly re-Try" });

        }

        const hashedPassword=  await bcrypt.hash(newPassword, 10);

        user.password= hashedPassword;
        user.resetOtp="";
        user.resetOtpExpiresAt=0;

        await user.save();
         return res.json({ success: true, message: "Password reset successfully" });
        
    } catch (error) {

        return res.json({ success: false, message: error.message });
        
    }

}