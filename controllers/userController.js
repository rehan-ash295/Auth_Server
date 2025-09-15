import UserModel from "../models/UserModal.js";
export const getUserDetails= async(req, res)=>{
    try {

        //const {user_Id}=req.body;
         const user_Id = req.user?.id;

        const user= await UserModel.findById(user_Id);
        if(!user){
            return res.json({ success: false, message: "user not found" });

        }

        return res.json({
            success: true,
            userData:{
                name: user.name,
                isAccountVerified: user.isAccountVerified


            }
        })
        
    } catch (error) {

        return res.json({ success: false, message: error.message });
        
    }
}