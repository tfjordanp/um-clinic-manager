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

app.get('/',(_,res)=>{
    res.json({good: 'BOOM'});
});

app.use('/api/v1/user', userRouter);


app.listen(PORT, err => {
    if (err){
        console.error(err);
    }
    else{
        console.log(`Server is connected on port ${PORT}`);
    }
});

