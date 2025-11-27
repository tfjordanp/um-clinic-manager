import mongoose, { Schema, Document } from 'mongoose';

export interface IPatient extends Document {
    firstName: string;
    lastName: string;
    contactNumber?: string;
    dateOfBirth?: Date;
    address?: string;
    registeredAt: Date;
}

/**
 * Patient Schema: Stores personal information.
 */
const PatientSchema: Schema = new Schema({
    firstName: {
        type: String,
        required: true,
        trim: true,
    },
    lastName: {
        type: String,
        required: true,
        trim: true,
    },
    contactNumber: {
        type: String,
        unique: true, 
        sparse: true, 
    },
    dateOfBirth: {
        type: Date,
    },
    address: {
        type: String,
    },
    registeredAt: {
        type: Date,
        default: Date.now,
    },
});

const modelName = 'Patient';
const PatientModel = (mongoose.models[modelName] as mongoose.Model<IPatient>) || mongoose.model<IPatient>(modelName, PatientSchema);

export default PatientModel;