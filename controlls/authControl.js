import user from"../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


//   user register

const register=async(req ,res,next)=>{
    try{
       const {name,email,password}=req.body;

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

        console.log("REGISTER REQUEST RECEIVED");
console.log("REGISTER EMAIL:", email);
const saveUser = await user.create({
  name,
  email,
  password: hashPassword,
  role: "student"
});


// MongoDB test
const totalUsers = await user.countDocuments();



res.status(201).json({
  success: true,
  message: "Register is successful",
  saveUser: {
    name: saveUser.name,
    email: saveUser.email,
    role: saveUser.role
  }
});

    }catch(error){
        next(error);
    }
};

// user login


const login = async (req, res, next) => {
  try {
   

    const { password, email } = req.body;

   const foundUser = await user.findOne({ email }).select("+password");

    if (!foundUser) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      foundUser.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: foundUser._id,
        role: foundUser.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: foundUser._id,
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role
      }
    });

  } catch (error) {
    next(error);
  }
};




export  {register,login}