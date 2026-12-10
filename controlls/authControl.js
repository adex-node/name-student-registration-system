import user from"../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


//   user register

const register=async(req ,res,next)=>{
    try{
        const {name,email,password,role}=req.body;

        const existingUser=await user.findOne({email})
        if(existingUser){
            return res.status(400).json({
                message:"user  aredy  exist"
            });
        }
// password  hashed
        const hashPassword = await bcrypt.hash(password ,10)
        if(!hashPassword ){
            return res.status(400).json({
                message:"invalid password"
            });

        }

        const saveUser=await user.create({
            name,email,password: hashPassword,role
        });

        res.status(201).json({
            success:true,
            message:"rgister is  successfully",saveUser:{
                name:saveUser.name,
                email:saveUser.email,
                role:saveUser.role
            }

            
        });

    }catch(error){
        next(error);
    }
};

// user login

const login=async(req ,res,next)=>{
    try{
        console.log("LOGIN FUNCTION STARTED");
        console.log("Request body:", req.body);
const {password,email}=req.body;
const foundUser=await user.findOne({email});

if(!foundUser){
    return res.status(400).json({
        success:true,
        message:"invalid email and  password"
    });
}
// maches  hased  password



const isMacth = await bcrypt.compare(password, foundUser.password);
if(!isMacth){
    return res.status(400).json({
        success:false,
        massage:"imvalid email and password"
    });
}

const token = jwt.sign(
            {
                id: foundUser._id,
                role: foundUser.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );
return res.status(200).json({
    success:true,
    message:"login is  successfully",
    token
})
    }catch(error){
        next(error);
    }
}

// module  exports

export  {register,login}