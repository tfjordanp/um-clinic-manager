import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    username: string;
    passwordHash: string;
    userRole: 'Doctor' | 'Receptionist';
    fullName: string;
    avatarUrl: string;
    createdAt: Date;
    lastLogin: Date;
    description: string;
}

/**
 * User Schema: Represents clinic personnel (Doctor or Receptionist).
 */
const UserSchema: Schema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    passwordHash: { 
        type: String,
        required: true,
    },
    userRole: {
        type: String,
        required: true,
        enum: ['Doctor', 'Receptionist'], 
    },
    fullName: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: false,
    },
    avatarUrl: {
        type: String,
        required: false, 
   },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    lastLogin: {
        type: Date,
        default: Date.now,
    },
});

const modelName = 'User';
const UserModel = (mongoose.models[modelName] as mongoose.Model<IUser>) || mongoose.model<IUser>(modelName, UserSchema);

export default UserModel;