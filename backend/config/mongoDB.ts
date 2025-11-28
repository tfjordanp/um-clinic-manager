import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

export const connectDB = async () => {
    mongoose.connection.on('connected',() => console.log('Database connected'));
    
    await mongoose.connect(process.env['MONGODB_URI'] || 
        (await MongoMemoryServer.create({instance: {dbPath: process.env['LOCAL_MONGODB_PATH']}})).getUri());
}
