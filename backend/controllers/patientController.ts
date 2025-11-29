import express from 'express';
import mongoose from 'mongoose'; // <-- Added Mongoose import for error handling
import PatientModel, { type IPatient } from '../models/patient.ts'; 
import { type AuthRequest } from '../middlewares/permissions.ts';

/**
 * @route POST /api/v1/patients
 * @description Registers a new patient. 
 * @access Private (Receptionist Only)
 */
export const createPatient = async (req: AuthRequest, res: express.Response): Promise<void> => {
    const { firstName, lastName, contactNumber, dateOfBirth, address } = req.body;
    
    if (!firstName || !lastName) {
        res.status(400).json({ message: 'First name and last name are required for patient registration.' });
        return;
    }
    
    try {
        // 1. Check for existing patient by contact number (if provided)
        if (contactNumber) {
            const existingPatient = await PatientModel.findOne({ contactNumber: contactNumber.trim() });
            if (existingPatient) {
                res.status(400).json({ message: 'A patient with this contact number is already registered.' });
                return;
            }
        }
        // 2. Construct the new patient object
        const newPatientData = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            contactNumber: contactNumber?.trim(),
            address: address?.trim(),
            // Date of Birth is automatically converted to Date type by Mongoose if it's a valid string
            dateOfBirth: dateOfBirth, 
        };

        // 3. Create and save the document using Mongoose
        const newPatient: IPatient = new PatientModel(newPatientData);
        const savedPatient = await newPatient.save();

        res.status(201).json({ 
            id: savedPatient._id, 
            firstName: savedPatient.firstName,
            lastName: savedPatient.lastName,
            contactNumber: savedPatient.contactNumber,
            dateOfBirth: savedPatient.dateOfBirth?.toISOString(),
            registeredAt: savedPatient.registeredAt.toISOString(),
            message: 'Patient registered successfully.' 
        });

    } catch (error) {
        console.error('[CREATE PATIENT ERROR]', error);
        res.status(500).json({ message: 'Server error during patient registration.' });
    }
};


/**
 * @route GET /api/v1/patients/:id
 * @description Retrieves a single patient by ID.
 * @access Private (Doctor/Receptionist)
 */
export const getPatientById = async (req: AuthRequest, res: express.Response): Promise<void> => {
    const patientId = req.params.id;

    try {
        // Find patient by Mongoose ID
        const patient = await PatientModel.findById(patientId);

        if (!patient) {
            res.status(404).json({ message: 'Patient not found.' });
            return;
        }

        // Format Date objects to ISO String for API response
        res.status(200).json({
            id: patient._id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            contactNumber: patient.contactNumber,
            dateOfBirth: patient.dateOfBirth?.toISOString(),
            address: patient.address,
            registeredAt: patient.registeredAt.toISOString(),
        });

    } catch (error) {
        // Mongoose throws an error if the ID format is invalid
        if (error instanceof mongoose.Error.CastError) {
            res.status(400).json({ message: 'Invalid patient ID format.' });
            return;
        }
        console.error('[GET PATIENT ERROR]', error);
        res.status(500).json({ message: 'Server error retrieving patient details.' });
    }
};


/**
 * @route GET /api/v1/patients?name=...
 * @description Search/List all patients. Supports searching by prefix match on firstName or lastName.
 * @access Private (Doctor/Receptionist)
 */
export const searchPatients = async (req: AuthRequest, res: express.Response): Promise<void> => {
    
    // We expect a query parameter 'name' for searching by first/last name prefix
    const nameSearch = req.query.name as string; 
    
    try {
        let queryFilter: any = {};

        // If a name search term is provided, build a $regex filter for prefix matching
        if (nameSearch && nameSearch.trim()) {
            const searchPattern = nameSearch.trim();
            // Create a case-insensitive regex for "starts with" (^ prefix)
            const searchRegex = new RegExp(`^${searchPattern}`, 'i'); 

            // Use $or to search both firstName and lastName fields
            queryFilter = {
                $or: [
                    { firstName: { $regex: searchRegex } },
                    { lastName: { $regex: searchRegex } }
                ]
            };
        }
        // If nameSearch is empty or whitespace, queryFilter remains {} and lists all patients
        
        // Fetch patients based on the filter
        const patients = await PatientModel.find(queryFilter);
        
        // Format the results
        const formattedPatients = patients.map(patient => ({
            id: patient._id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            contactNumber: patient.contactNumber,
            dateOfBirth: patient.dateOfBirth?.toISOString(),
            registeredAt: patient.registeredAt.toISOString(),
        }));

        res.status(200).json(formattedPatients);

    } catch (error) {
        console.error('[SEARCH PATIENTS ERROR]', error);
        res.status(500).json({ message: 'Server error searching for patients.' });
    }
};