import express from 'express';
import jwt from 'jsonwebtoken';
import UserModel from '../models/user.ts';
import { JWT_SECRET } from '../config/config.ts';


/**
 * Middleware to protect routes: Verifies the JWT token and attaches user data to the request.
 */
const protect = async (req: express.Request, res: express.Response, next: () => void): Promise<void> => {
    let token;

    // Check for the token in the 'Authorization' header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header (e.g., "Bearer XXX.YYY.ZZZ")
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, JWT_SECRET) as { id: string, role: string };

            // Attach user data (without password hash) to the request
            const user = await UserModel.findById(decoded.id).select('-passwordHash');

            if (!user) {
                res.status(401).json({ message: 'Not authorized, user not found.' });
                return;
            }

            // Attach the user object to the request for subsequent middleware/controller use
            (req as any).user = {id: user._id,email: user.email,fullName: user.fullName, userRole: user.userRole, createdAt: user.createdAt, lastLogin: user.lastLogin};
            
            next();

        } catch (error) {
            console.error('[AUTH FAILURE]', error);
            res.status(401).json({ message: 'Not authorized, token failed or expired.' });
            return;
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token provided.' });
    }
};

export default protect;