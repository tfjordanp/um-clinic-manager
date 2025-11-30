import { Router } from 'express';
import { isReceptionist, isDoctor, isClinicStaff } from '../middlewares/permissions.ts';
import protect from '../middlewares/protect.ts';
import { 
    createToken, 
    getDoctorQueue, 
    updateTokenBillingStatus, 
    updateTokenStatus ,
    getAll,
} from '../controllers/tokenController.ts';

const router = Router();

// Route: POST /api/v1/tokens
// Access: Private (Receptionist Only)
// Description: Allows a receptionist to assign a new token to a patient and doctor.
router.post('/', protect, isReceptionist, createToken);

// Route: GET /api/v1/tokens/queue
// Access: Private (Doctor Only)
// Description: Allows a doctor to see their current patient queue.
router.get('/queue', protect, isDoctor, getDoctorQueue);

// Route: PUT /api/v1/tokens/:id/status
// Access: Private (Doctor/Receptionist)
// Description: Allows staff to update the clinical status of a token (e.g., In Consultation, Completed).
router.put('/:id/status', protect, isClinicStaff, updateTokenStatus);

// Route: PUT /api/v1/tokens/:id/billing
// Access: Private (Receptionist Only)
// Description: Allows a receptionist to update the payment status and amount of a token.
router.put('/:id/billing', protect, isReceptionist, updateTokenBillingStatus);

router.get('/',protect,isReceptionist,getAll);

export default router;