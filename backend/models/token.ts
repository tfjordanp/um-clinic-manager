import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IToken extends Document {
    tokenNumber: number;
    patientRef: Types.ObjectId; // Reference to Patient
    receptionistRef: Types.ObjectId; // Reference to User (Receptionist)
    doctorRef: Types.ObjectId; // Reference to Doctor (Assigned doctor)
    assignedAt: Date;
    status: 'Waiting' | 'In Consultation' | 'Completed' | 'Cancelled';
}


/**
 * Token Schema: Represents a single patient visit/consultation request.
 */
const TokenSchema: Schema = new Schema({
    tokenNumber: {
        type: Number,
        required: true,
    },
    
    patientRef: {
        type: Schema.Types.ObjectId,
        ref: 'Patient',
        required: true,
    },

    receptionistRef: {
        type: Schema.Types.ObjectId,
        ref: 'User', 
        required: true,
    },

    doctorRef: {
        type: Schema.Types.ObjectId,
        ref: 'User', 
        required: true,
    },
    
    assignedAt: {
        type: Date,
        default: Date.now,
    },
    
    status: {
        type: String,
        required: true,
        default: 'Waiting',
        enum: ['Waiting', 'In Consultation', 'Completed', 'Cancelled'],
    },
});

const modelName = 'Token';
const TokenModel = (mongoose.models[modelName] as mongoose.Model<IToken>) || mongoose.model<IToken>(modelName, TokenSchema);

export default TokenModel;