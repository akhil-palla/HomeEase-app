import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import { ROLES } from "../constants/enums.js";
import {
    findUserByEmail,
    findUserByPhone,
    createUser,
    findUserById
} from "../models/userModel.js";
//Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { user_id:userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );
};
//user registration
export const registerUser = async (req,res) => {
    const {
        full_name,
        email,
        phone,
        password,
        role=ROLES.CUSTOMER
    } = req.body;

    //prevent unauthorized admin registration
    if (![ROLES.CUSTOMER,ROLES.PROVIDER].includes(role)) {
        throw new ApiError(400, "Invalid registration role");
    }
    //check existing email
    const existingEmail = await findUserByEmail(email);
    if (existingEmail) {
        throw new ApiError(409,"Email already registered");
    }
    //check existing phone number
    const existingPhone = await findUserByPhone(phone);
    if (existingPhone) {
        throw new ApiError(409,"Phone number already registered");
    }
    //Hash password
    const password_hash = await bcrypt.hash(password,10);

    //create user
    const user = await createUser({
        full_name,
        email,
        phone,
        password_hash,
        role
    });

    res.status(201).json({
        success:true,
        message:"User registered successfully",
        user,
        token:generateToken(user.user_id)
    });
};

//user login
export const loginUser = async (req,res) => {
    const { email,password } = req.body;

    const user = await findUserByEmail(email);

    // Same message for every failure, so attackers can't tell which part was wrong
    if (!user || !user.is_active) {
        throw new ApiError(401, "Invalid email or password");
    }
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password");
    }
    res.status(200).json({
        success:true,
        message:"User logged in successfully",
        token:generateToken(user.user_id),
        user: {
            user_id:user.user_id,
            full_name: user.full_name,
            email: user.email,
            phone: user.phone,
            role: user.role
        }
    });
};

//Get logged-in user profile
export const getMe = async (req,res) => {
    const user = await findUserById(req.user.user_id);
    if(!user) {
        throw new ApiError(404,"User not found");
    }
    res.status(200).json({
        success:true,
        message:"User profile retrieved successfully",
        user
    });
}
