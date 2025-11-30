import express from 'express';
import jwt from 'jsonwebtoken';
import UserModel from '../models/user.ts';
import { JWT_SECRET } from '../config/config.ts';


/**
 * Middleware to protect routes: Verifies the JWT token from the Authorization header 
 * and attaches user data to the request.
 */
const protect = async (req: express.Request, res: express.Response, next: () => void): Promise<void> => {
    let token: string | undefined;

    // Get token from the Authorization header (Expected format: "Bearer <token>")
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        // Extract the token part after 'Bearer '
        token = req.headers.authorization.split(' ')[1];
    }

    // Check if a token was found
    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token provided.' });
        return;
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET) as { id: string, role: string };

        // Attach user data (without password hash) to the request
        const user = await UserModel.findById(decoded.id).select('-passwordHash');

        if (!user) {
            res.status(401).json({ message: 'Not authorized, user not found.' });
            return;
        }

        // Attach the user object to the request for subsequent middleware/controller use
        // NOTE: You may want to define a proper interface for `req.user` in a declaration file.
        (req as any).user = {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            userRole: user.userRole,
            createdAt: user.createdAt,
            lastLogin: user.lastLogin
        };
        
        // 6. Proceed to the next middleware/route handler
        next();

    } catch (error) {
        console.error('[AUTH FAILURE]', error);
        // This catch block handles failed verification (invalid signature, expired, etc.)
        res.status(401).json({ message: 'Not authorized, token failed or expired.' });
        return;
    }
};
export default protect;