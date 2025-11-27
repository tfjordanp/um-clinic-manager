import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import { connectDB } from './config/mongoDB.ts';

import userRouter from './routes/userRouter.ts';

const app = express();
const PORT = process.env['PORT'] || 4000;

connectDB();

app.use(express.json());
app.use(cors());

app.use('/api/v1/users', userRouter);

app.use((req: express.Request, res: express.Response) => {
    res.status(404).json({ message: `Not Found - The requested URL ${req.originalUrl} does not exist.` });
});

app.listen(PORT, () => {
    console.log(`Server is connected on port ${PORT}`);
});


