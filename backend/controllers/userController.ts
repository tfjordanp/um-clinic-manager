import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import UserModel, { type IUser } from '../models/user.ts';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/config.ts';


// Helper function to generate a JWT token
const generateToken = (id: string, role: string): string => {
    return jwt.sign({ id, role }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });
};


export const registerUser = async (req: express.Request, res: express.Response): Promise<void> => {
    const { email, password, fullName, userRole } = req.body;

    if (!email || !password || !fullName || !userRole) {
        res.status(400).json({ message: 'Please enter all required fields.' });
        return;
    }

    try {
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            res.status(400).json({ message: 'User already exists.' });
            return;
        }

        // Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser: IUser = new UserModel({
            email,
            passwordHash,
            fullName,
            userRole,
            // avatarUrl uses the default from the schema if not provided
        });

        const user = await newUser.save();
        
        // Generate token upon successful registration
        const token = generateToken(user._id.toString(), user.userRole);

        res.cookie('jwt', token, {
            httpOnly: false, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: 'strict', 
            maxAge: JWT_EXPIRES_IN
        });

        res.status(201).json({
            token,
            user: { id: user._id, email: user.email, role: user.userRole }
        });

    } catch (error) {
        console.error('[REGISTER ERROR]', error);
        res.status(500).json({ message: (error as any).message });
    }
};


/**
 * Handles user login, verifies credentials, and issues a JWT token.
 */
export const loginUser = async (req:express.Request, res:express.Response): Promise<void> => {
    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400).json({ message: 'Username and password are required.' });
        return;
    }

    try {
        const user = await UserModel.findOne({ email });

        if (!user) {
            res.status(401).json({ message: 'This account is not registered' });
            return;
        }

        // Compare the provided password with the stored hash
        const isMatch = await bcrypt.compare(password, user.passwordHash);

        if (!isMatch) {
            res.status(401).json({ message: 'Wrong Password' });
            return;
        }

        // Successful login: Generate and send JWT token
        const token = generateToken(user._id.toString(), user.userRole);
        
        // Update last login (optional but good practice)
        user.lastLogin = new Date();
        await user.save();

        res.cookie('jwt', token, {
            httpOnly: false, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: 'strict', 
            maxAge: JWT_EXPIRES_IN
        });

        res.status(200).json({
            token,
            user: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                userRole: user.userRole,
                avatarUrl: user.avatarUrl
            },
            message: `Login successful. Welcome, ${user.userRole}.`
        });

    } catch (error) {
        console.error('[LOGIN ERROR]', error);
        res.status(500).json({ message: 'Server error during login.' });
    }
};


/**
 * Gets the profile of the currently logged-in user.
 * Assumes 'protect' middleware has run and attached user data.
 */
export const getMe = async (req:express.Request, res:express.Response): Promise<void> => {
    // The user object is already attached by the 'protect' middleware
    const user = (req as any).user; 

    // user is an IUser document without the passwordHash
    res.status(200).json(user);
};

export const getDoctors = async (req:express.Request, res:express.Response): Promise<void> => {
    try{
        const doctors = await UserModel.find().where('userRole','Doctor').select('-passwordHash');
        res.status(200).json(doctors);
    } catch(error){
        res.status(500).json({message: String(error)});
    }
};

export const logout = async (req:express.Request, res:express.Response): Promise<void> => {
    res.cookie('jwt', '', { httpOnly: false, expires: new Date(0) });
    res.status(200).json({ success: true, message: 'Logged out.' });
}