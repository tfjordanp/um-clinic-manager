import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IPrescription extends Document {
    tokenRef: Types.ObjectId;
    doctorRef: Types.ObjectId;
    patientRef: Types.ObjectId;
    prescriptionDetails: string;
    datePrescribed: Date;
}

/**
 * Prescription Schema: Stores the doctor's recommended medical instructions.
 */
const PrescriptionSchema: Schema = new Schema({
    // Relationship: Prescription is the outcome of one Token (1-to-1 relationship)
    tokenRef: {
        type: Schema.Types.ObjectId,
        ref: 'Token',
        required: true,
        unique: true, 
    },

    // Relationship: Prescription created by one Doctor
    doctorRef: {
        type: Schema.Types.ObjectId,
        ref: 'User', 
        required: true,
    },
    
    // Relationship: For history retrieval, directly link to the Patient
    patientRef: {
        type: Schema.Types.ObjectId,
        ref: 'Patient',
        required: true,
    },

    prescriptionDetails: {
        type: String, 
        required: true,
    },
    
    datePrescribed: {
        type: Date,
        default: Date.now,
    },
});

const modelName = 'Prescription';
const PrescriptionModel = (mongoose.models[modelName] as mongoose.Model<IPrescription>) || mongoose.model<IPrescription>(modelName, PrescriptionSchema);

export default PrescriptionModel;