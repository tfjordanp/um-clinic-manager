import mongoose, { Schema, Document, Types } from 'mongoose';

export type TokenStatus = 'Waiting' | 'In Consultation' | 'Completed' | 'Cancelled';

export interface IToken extends Document {
    patientRef: Types.ObjectId; // Reference to Patient
    receptionistRef: Types.ObjectId; // Reference to User (Receptionist)
    doctorRef: Types.ObjectId; // Reference to Doctor (Assigned doctor)
    assignedAt: Date;
    status: TokenStatus;
    startedConsultationAt: Date;
    completedConsultationAt: Date;
}


/**
 * Token Schema: Represents a single patient visit/consultation request.
 */
const TokenSchema: Schema = new Schema({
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

    startedConsultationAt: {
        type: Date,
        required: false,
    },

    completedConsultationAt: {
        type: Date,
        required: false,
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