import express from 'express';
import mongoose from 'mongoose';
import TokenModel, { type IToken, type PaymentStatus, type TokenStatus } from '../models/token.ts';
import UserModel from '../models/user.ts'; // To verify if doctorId is valid
import PatientModel from '../models/patient.ts'; // To verify if patientId is valid
import { type AuthRequest } from '../middlewares/permissions.ts';

/**
 * @route POST /api/v1/tokens
 * @description Creates a new token for a patient for a specific doctor.
 * @access Private (Receptionist Only)
 */
export const createToken = async (req: AuthRequest, res: express.Response): Promise<void> => {
    const { patientId, doctorId } = req.body;
    
    // The receptionist is the one issuing the token
    const receptionistId = (req as any).user.id;

    if (!patientId || !doctorId) {
        res.status(400).json({ message: 'Patient ID and Doctor ID are required to issue a token.' });
        return;
    }

    try {
        // 1. Verify IDs exist and are valid Mongoose IDs
        if (!mongoose.Types.ObjectId.isValid(patientId) || !mongoose.Types.ObjectId.isValid(doctorId)) {
            res.status(400).json({ message: 'Invalid Patient ID or Doctor ID format.' });
            return;
        }

        const [patient, doctor] = await Promise.all([
            PatientModel.findById(patientId),
            UserModel.findById(doctorId)
        ]);
        
        if (!patient) {
            res.status(404).json({ message: 'Patient not found.' });
            return;
        }
        if (!doctor || doctor.userRole !== 'Doctor') {
            res.status(404).json({ message: 'Doctor not found or is not a Doctor role.' });
            return;
        }

        // 3. Create the new token document
        const newToken: IToken = new TokenModel({
            patientRef: patient._id,
            doctorRef: doctor._id,
            receptionistRef: receptionistId,
            status: 'Waiting',
        });

        const savedToken = await newToken.save();

        res.status(201).json({ 
            id: savedToken._id, 
            doctor,
            patient: patient,
            status: savedToken.status,
            message: `Token ${savedToken._id} issued successfully for Doctor ${doctor.fullName}.` 
        });

    } catch (error) {
        console.error('[CREATE TOKEN ERROR]', error);
        res.status(500).json({ message: 'Server error during token generation.' });
    }
};


/**
 * @route GET /api/v1/tokens/queue
 * @description Retrieves the queue (pending/consulting tokens) for the currently logged-in Doctor.
 * @access Private (Doctor Only)
 */
export const getDoctorQueue = async (req: AuthRequest, res: express.Response): Promise<void> => {
    // Doctor ID is available from the 'protect' middleware
    const doctorId = (req as any).user._id;
    
    try {
        // Find tokens that are 'Pending' or 'Consulting' for the logged-in doctor
        const queue = await TokenModel.find({
            doctor: doctorId,
            /*status: { $in: ['Pending', 'Consulting'] }*/
        })
        .sort({ assignedAt: 1 }) // Order by ascending token number
        // Populate the patient details for display
        .populate('patientRef', 'firstName lastName contactNumber') 
        .select('status patient assignedAt');
        
        res.status(200).json(queue);

    } catch (error) {
        console.error('[GET QUEUE ERROR]', error);
        res.status(500).json({ message: 'Server error retrieving doctor queue.' });
    }
};

export const getAll = async (req: AuthRequest, res: express.Response): Promise<void> => {
    
    try{
        const tokens = await TokenModel.find().populate('patientRef', 'firstName lastName contactNumber').populate('doctorRef','fullName');
        res.status(200).json(tokens);
    } catch(error){
        res.status(500).json({message: String(error)});
    }

};

/**
 * @route PUT /api/v1/tokens/:id/status
 * @description Updates the status of a specific token (e.g., to Consulting or Completed).
 * @access Private (Doctor/Receptionist)
 */
export const updateTokenStatus = async (req: AuthRequest, res: express.Response): Promise<void> => {
    const tokenId = req.params.id;
    const { status } = req.body;
    
    const allowedStatuses: TokenStatus[] = ['In Consultation', 'Completed', 'Cancelled'];

    if (!status || !allowedStatuses.includes(status)) {
        res.status(400).json({ message: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}` });
        return;
    }
    
    try {
        if (!mongoose.Types.ObjectId.isValid(tokenId)) {
            res.status(400).json({ message: 'Invalid Token ID format.' });
            return;
        }

        const updateData: Partial<IToken> = { status };
        
        // Add timestamps based on the new status
        if (status === 'Consulting') {
            updateData.startedConsultationAt = new Date();
        } else if (status === 'Completed') {
            updateData.completedConsultationAt = new Date();
        }

        const updatedToken = await TokenModel.findByIdAndUpdate(
            tokenId,
            updateData,
            { new: true } // Return the updated document
        );

        if (!updatedToken) {
            res.status(404).json({ message: 'Token not found.' });
            return;
        }

        res.status(200).json({ 
            id: updatedToken._id,
            status: updatedToken.status,
            message: `Token ${updatedToken._id} status updated to ${updatedToken.status}.` 
        });

    } catch (error) {
        console.error('[UPDATE TOKEN STATUS ERROR]', error);
        res.status(500).json({ message: 'Server error updating token status.' });
    }
};

/**
 * @route PUT /api/v1/tokens/:id/billing
 * @description Updates the payment status and total amount for a token.
 * @access Private (Receptionist Only)
 */
export const updateTokenBillingStatus = async (req: AuthRequest, res: express.Response): Promise<void> => {
    const tokenId = req.params.id;
    const { paymentStatus, totalAmount } = req.body;
    const billerId = (req as any).user._id; // Get the ID of the logged-in user (the biller/receptionist)

    const allowedPaymentStatuses: PaymentStatus[] = ['Paid', 'Waived'];

    if (!paymentStatus || !allowedPaymentStatuses.includes(paymentStatus)) {
        res.status(400).json({ message: `Invalid paymentStatus. Must be one of: ${allowedPaymentStatuses.join(', ')}` });
        return;
    }
    
    // Total amount is only required if paymentStatus is not 'Paid' or 'Waived'
    if (paymentStatus === 'Pending' && totalAmount === undefined) {
         res.status(400).json({ message: 'Total amount is required when setting status to Pending.' });
         return;
    }

    try {
        if (!mongoose.Types.ObjectId.isValid(tokenId)) {
            res.status(400).json({ message: 'Invalid Token ID format.' });
            return;
        }

        // --- NEW LOGIC: Prevent update if already Paid or Waived ---
        const token = await TokenModel.findById(tokenId).select('paymentStatus');

        if (!token) {
            res.status(404).json({ message: 'Token not found.' });
            return;
        }

        if (token.paymentStatus === 'Paid' || token.paymentStatus === 'Waived') {
            res.status(400).json({ 
                message: `Billing status cannot be updated as the token is already marked as ${token.paymentStatus}.` 
            });
            return;
        }
        // --- END NEW LOGIC ---
        
        // Include billerRef and paymentStatus
        const updateData: Partial<IToken> = { 
            paymentStatus,
            // New requirement: set the billerRef to the logged-in receptionist's ID
            billerRef: billerId 
        };

        if (!totalAmount && paymentStatus==='Paid'){
            res.status(400).json({ message: `Invalid Amount. An amount must be specified if the status is Paid` });
            return;
        }

        // Only update totalAmount if it's explicitly provided
        if (totalAmount !== undefined && totalAmount !== null) {
            updateData.totalAmount = totalAmount;
        }

        const updatedToken = await TokenModel.findByIdAndUpdate(
            tokenId,
            updateData,
            { new: true } // Return the updated document
        );

        if (!updatedToken) {
            res.status(404).json({ message: 'Token not found.' });
            return;
        }

        res.status(200).json({ 
            id: updatedToken._id,
            paymentStatus: updatedToken.paymentStatus,
            totalAmount: updatedToken.totalAmount,
            // Include the ID of the biller in the response for verification
            billerRef: updatedToken.billerRef,
            message: `Token billing status updated to ${updatedToken.paymentStatus} by Biller ${billerId}.` 
        });

    } catch (error) {
        console.error('[UPDATE BILLING STATUS ERROR]', error);
        res.status(500).json({ message: 'Server error updating billing status.' });
    }
};