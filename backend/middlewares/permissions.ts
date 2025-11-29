import express from 'express';

// Define the structure of the user object attached by the 'protect' middleware
interface AuthUser {
    id: string;
    userRole: 'Doctor' | 'Receptionist';
}

// Extend the Request object to include the user property
export interface AuthRequest extends express.Request {
    user?: AuthUser;
}

/**
 * Middleware factory to authorize access based on user role.
 */
export const authorizeRole = (requiredRoles: Array<'Doctor' | 'Receptionist'>) => {
    return (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
        const userRole = req.user?.userRole;

        if (!userRole) {
            return res.status(403).json({ message: 'Authorization error: User role not found.' });
        }

        if (!requiredRoles.includes(userRole)) {
            return res.status(403).json({ 
                message: `Forbidden: Access restricted to the following roles: ${requiredRoles.join(', ')}.` 
            });
        }
        
        next();
    };
};

/**
 * Middleware to check if the user is a Receptionist.
 */
export const isReceptionist = authorizeRole(['Receptionist']);

/**
 * Middleware to check if the user is a Doctor.
 */
export const isDoctor = authorizeRole(['Doctor']);

/**
 * Middleware to check if the user is either a Doctor or a Receptionist (Clinic Staff).
 */
export const isClinicStaff = authorizeRole(['Doctor', 'Receptionist']);

