import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import 'dotenv/config';

import { connectDB } from './config/mongoDB.ts';

import userRouter from './routes/userRouter.ts';
import patientRouter from './routes/patientRouter.ts';
import tokenRouter from './routes/tokenRouter.ts';
import prescriptionRouter from './routes/prescriptionRouter.ts';

import { clearDatabase } from './dev/refresh.ts';
import { seedDatabase } from './dev/seed.ts';

const app = express();
const PORT = process.env['PORT'] || 4000;

(async () => {
    await connectDB();
    if (process.env.NODE_ENV !== 'production'){
        await clearDatabase();
        await seedDatabase();
    }
})();


app.use(express.json());
app.use(cookieParser());
app.use(cors());

app.use(morgan('common'));

app.use('/api/v1/user', userRouter);
app.use('/api/v1/patients', patientRouter);
app.use('/api/v1/tokens', tokenRouter);
app.use('/api/v1/prescriptions', prescriptionRouter);


app.listen(PORT, err => {
    if (err){
        console.error(err);
    }
    else{
        console.log(`Server is connected on port ${PORT}`);
    }
});

