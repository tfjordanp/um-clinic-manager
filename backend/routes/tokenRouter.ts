import { Router } from 'express';
import { isReceptionist, isDoctor, isClinicStaff } from '../middlewares/permissions.ts';
import protect from '../middlewares/protect.ts';
import { 
    createToken, 
    getDoctorQueue, 
    updateTokenStatus 
} from '../controllers/tokenController.ts';

const router = Router();

// Route: POST /api/v1/tokens
// Access: Private (Receptionist Only)
// Description: Allows a receptionist to issue a new token.
router.post('/create', protect, isReceptionist, createToken);

// Route: GET /api/v1/tokens/queue
// Access: Private (Doctor Only)
// Description: Allows a doctor to see their current patient queue.
router.get('/queue', protect, isDoctor, getDoctorQueue);

// Route: PUT /api/v1/tokens/:id/status
// Access: Private (Doctor/Receptionist)
// Description: Allows staff to update the status of a token (e.g., Consulting, Completed).
router.put('/:id/status', protect, isClinicStaff, updateTokenStatus);


export default router;