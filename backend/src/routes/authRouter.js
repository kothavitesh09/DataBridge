import { Router } from "express";
import { createAccountWithGoogle, loginWithGoogle } from "../controllers/authController.js";

const authRouter = Router();
authRouter.post('/google', loginWithGoogle);
authRouter.post('/google/signup', createAccountWithGoogle);

export default authRouter;
