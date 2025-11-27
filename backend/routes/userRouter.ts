import express from 'express';

import { loginUser, getMe, registerUser } from '../controllers/userController';

const userRouter = express.Router();


export default userRouter;
