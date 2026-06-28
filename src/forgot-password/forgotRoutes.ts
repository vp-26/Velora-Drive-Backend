// src/forgot-password/forgotRoutes.ts
import { Router } from 'express';
import { resetPassword, sendOtpController, verifyOtpController } from './forgotControl';

const router = Router();

router.post('/send-otp', sendOtpController);
router.post('/verify-otp', verifyOtpController);
router.post("/reset-password", resetPassword);
export default router; 
