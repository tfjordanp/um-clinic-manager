import express from 'express';
import protect from '../middlewares/protect.ts'; 
import { createPatient, getPatientById, searchPatients } from '../controllers/patientController.ts';
import { isReceptionist, isClinicStaff } from '../middlewares/permissions.ts';

const router = express.Router();

/**
 * @route POST /api/v1/patients
 * @description Registers a new patient. Only accessible by Receptionists.
 * @access Private (Receptionist)
 */
router.post('/create', protect, isReceptionist, createPatient);

/**
 * @route GET /api/v1/patients
 * @description Searches for or lists patients. Accessible by Doctors and Receptionists.
 * @access Private (Doctor/Receptionist)
 */
router.get('/search', protect, isClinicStaff, searchPatients);

/**
 * @route GET /api/v1/patients/:id
 * @description Retrieves a single patient's details. Accessible by Doctors and Receptionists.
 * @access Private (Doctor/Receptionist)
 */
router.get('/:id', protect, isClinicStaff, getPatientById);

export default router;