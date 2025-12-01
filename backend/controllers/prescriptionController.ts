import express from 'express';
import mongoose from 'mongoose';
import PrescriptionModel from '../models/prescription.ts'; 
import TokenModel from '../models/token.ts';
import { type AuthRequest } from '../middlewares/permissions.ts';

/**
 * @route POST /api/v1/prescriptions
 * @description Creates a new prescription for a given token.
 * @access Private (Doctor Only)
 */
export const createPrescription = async (req: AuthRequest, res: express.Response): Promise<void> => {
    // Uses tokenRef and prescriptionDetails from the new model schema
    const { tokenId, prescriptionDetails } = req.body; 
    const doctorId = (req as any).user._id;

    if (!tokenId || !prescriptionDetails) {
        res.status(400).json({ message: 'Token ID and prescription details are required.' });
        return;
    }

    try {
        if (!mongoose.Types.ObjectId.isValid(tokenId)) {
            res.status(400).json({ message: 'Invalid Token ID format.' });
            return;
        }

        // 1. Find the token and ensure it exists and is assigned to this doctor
        const token = await TokenModel.findById(tokenId);

        if (!token) {
            res.status(404).json({ message: 'Token not found.' });
            return;
        }

        // 2. Authorization Check: Ensure the logged-in doctor is the one assigned to this token
        // This check is essential and relies on the 'doctor' field in the Token model.
        if (token.doctorRef._id.toString() !== doctorId.toString()) {
            res.status(403).json({ message: 'Forbidden: You are not assigned to this patient token.' });
            return;
        }

        // 3. Check for existing prescription for this token (unique constraint on tokenRef)
        const existingPrescription = await PrescriptionModel.findOne({ tokenRef: tokenId });
        if (existingPrescription) {
            res.status(400).json({ message: 'A prescription for this token already exists.' });
            return;
        }
        
        // 4. Create the new prescription. doctorRef is omitted as it is no longer in the schema.
        const newPrescription = new PrescriptionModel({
            tokenRef: token._id,
            prescriptionDetails: prescriptionDetails,
        });

        const savedPrescription = await newPrescription.save();

        // Optional: Update the token status to 'Completed' after prescription is written
        await TokenModel.findByIdAndUpdate(tokenId, { status: 'Completed', completedConsultationAt: new Date() });
        
        res.status(201).json({ 
            id: savedPrescription._id, 
            tokenRef: savedPrescription.tokenRef,
            datePrescribed: savedPrescription.datePrescribed,
            message: `Prescription successfully issued for Token ${token._id}.` 
        });

    } catch (error) {
        console.error('[CREATE PRESCRIPTION ERROR]', error);
        res.status(500).json({ message: 'Server error during prescription creation.' });
    }
};


/**
 * @route GET /api/v1/prescriptions/history/:patientId
 * @description Retrieves all prescriptions for a specific patient by querying through the Token model.
 * @access Private (Doctor/Receptionist)
 */
export const getPatientHistory = async (req: AuthRequest, res: express.Response): Promise<void> => {
    const patientId = req.params.patientId;

    try {
        if (!mongoose.Types.ObjectId.isValid(patientId)) {
            res.status(400).json({ message: 'Invalid Patient ID format.' });
            return;
        }

        // 1. Find all Token IDs belonging to the patient
        const tokens = await TokenModel.find({ patient: patientId }).select('_id');
        const tokenIds = tokens.map(t => t._id);

        if (tokenIds.length === 0) {
            res.status(200).json([]); // No prescriptions found if no tokens exist
            return;
        }
        
        // 2. Find prescriptions using the collected token IDs
        const history = await PrescriptionModel.find({ 
            tokenRef: { $in: tokenIds } 
        })
        .sort({ datePrescribed: -1 })
        // 3. Nested Population: Get doctor details via the Token
        .populate({
            path: 'tokenRef',
            select: 'issuedAt doctor', // Fields needed from Token
            populate: {
                path: 'doctor', // Populate the 'doctor' field nested inside the Token
                select: 'fullName username', // Fields needed from the User (Doctor)
            }
        });

        res.status(200).json(history);

    } catch (error) {
        console.error('[GET PRESCRIPTION HISTORY ERROR]', error);
        res.status(500).json({ message: 'Server error retrieving patient history.' });
    }
};

export const getAll = async (req: AuthRequest, res: express.Response): Promise<void> => {
    try {

        // 1. Find all Token IDs belonging to the patient
        const tokens = await TokenModel.find({ user: req.user?.id }).select('_id');
        const tokenIds = tokens.map(t => t._id);

        if (tokenIds.length === 0) {
            res.status(200).json([]); // No prescriptions found if no tokens exist
            return;
        }
        
        // 2. Find prescriptions using the collected token IDs
        const history = await PrescriptionModel.find({ 
            tokenRef: { $in: tokenIds } 
        })
        .sort({ datePrescribed: -1 })
        // 3. Nested Population: Get doctor details via the Token
        .populate({
            path: 'tokenRef',
            select: 'issuedAt doctor', // Fields needed from Token
            populate: {
                path: 'doctorRef', // Populate the 'doctor' field nested inside the Token
                select: 'fullName username', // Fields needed from the User (Doctor)
            }
        });

        res.status(200).json(history);

    } catch (error) {
        console.error('[GET PRESCRIPTION HISTORY ERROR]', error);
        res.status(500).json({ message: 'Server error retrieving patient history.' });
    }
};

