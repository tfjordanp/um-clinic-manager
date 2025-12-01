import express from 'express';

import { loginUser, getMe, registerUser, logout, getDoctors } from '../controllers/userController.ts';
import protect from '../middlewares/protect.ts';
import { isReceptionist } from '../middlewares/permissions.ts';

const userRouter = express.Router();

userRouter.post('/register',registerUser);
userRouter.post('/login',loginUser);
userRouter.get('/me',protect,getMe);
userRouter.post('/logout',protect,logout);
userRouter.get('/doctors',protect,isReceptionist,getDoctors);

export default userRouter;
