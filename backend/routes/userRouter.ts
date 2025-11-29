import express from 'express';

import { loginUser, getMe, registerUser, logout } from '../controllers/userController.ts';
import protect from '../middlewares/protect.ts';

const userRouter = express.Router();

userRouter.post('/register',registerUser);
userRouter.post('/login',loginUser);
userRouter.get('/me',protect,getMe);
userRouter.get('/logout',protect,logout);

export default userRouter;
