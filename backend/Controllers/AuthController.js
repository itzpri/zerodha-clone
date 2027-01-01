const User = require("../model/UsersModel");
const { createSecretToken } = require("../util/SecretToken");
const bcrypt = require("bcryptjs");


//Signup
module.exports.Signup = async (req, res, next) => {
  try {
    const { email, password, username, createdAt } = req.body;
    if(typeof email!=="string" || typeof username!=="string" || typeof password!=="string" || password.length<12 || password.length>72) return res.status(400).json({success:false,message:"Invalid demo account fields"});
    const existingUser = await User.findOne({ email:email.trim().toLowerCase() });
    if (existingUser) {
      return res.json({ message: "User already exists" });
    }
    const user = await User.create({ email:email.trim().toLowerCase(), password, username:username.trim() });
    const token = createSecretToken(user._id);
    res.cookie("token", token, {
      httpOnly:true, secure:process.env.NODE_ENV==="production", sameSite:"lax", path:"/", maxAge:3*24*60*60*1000,
    });
    res
      .status(201)
      .json({ message: "User signed in successfully", success: true });
    return;
  } catch (error) {
    return res.status(500).json({success:false,message:"Demo account creation failed"});
  }
};


//Login

module.exports.Login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email!=="string" || typeof password!=="string" || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const user = await User.findOne({email:email.trim().toLowerCase()});

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Incorrect email or password"
            });
        }

        const auth = await bcrypt.compare(password, user.password);

        if (!auth) {
            return res.status(401).json({
                 success: false,
                message: "Incorrect email or password"
            });
        }

        const token = createSecretToken(user._id);

        res.cookie("token", token, {
            httpOnly: true,
             secure: process.env.NODE_ENV==="production",
            sameSite: "lax"
        });

        return res.status(200).json({
            message: "User logged in successfully",
            success: true
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
             success: false,
            message: "Something went wrong"
        });
    }
};