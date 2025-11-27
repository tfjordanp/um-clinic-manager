import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import { connectDB } from './config/mongoDB.ts';

const app = express();
const PORT = process.env['PORT'] || 4000;

connectDB();

app.use(express.json());
app.use(cors());

app.listen(PORT, () => {
    console.log(`Server is connected on port ${PORT}`);
});


