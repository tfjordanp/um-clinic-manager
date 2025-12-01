import { Router } from 'express';
import { isDoctor, isClinicStaff } from '../middlewares/permissions.ts';
import protect from '../middlewares/protect.ts';
import { 
    createPrescription,
    getPatientHistory,
    getAll
} from '../controllers/prescriptionController.ts';

const router = Router();

// Route: POST /api/v1/prescriptions
// Access: Private (Doctor Only)
// Description: Allows a doctor to submit a prescription for a specific token.
router.post('/', protect, isDoctor, createPrescription);

// Route: GET /api/v1/prescriptions/history/:patientId
// Access: Private (Doctor/Receptionist)
// Description: Allows staff to retrieve a patient's full prescription history.
router.get('/history/:patientId', protect, isClinicStaff, getPatientHistory);

router.get('/history', protect, isDoctor, getAll);

export default router;