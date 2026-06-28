import { Request, Response } from "express";
import nodemailer from "nodemailer";
import { generateOtp, saveOtp, verifyOtp } from "./fotpStore";
import userModel from "../user/userModel";
import bcrypt from "bcrypt";

export const transporter = nodemailer.createTransport({
   service: "gmail",
   auth: {
      user: "veloradrive83@gmail.com",
      pass: "eqhirtjkaiqdwfde",
   },
});

// export async function sendOtpController(req: Request, res: Response) {
//    const { email } = req.body;
//    if (!email) return res.status(400).json({ message: "Email required" });

//    const otp = generateOtp();
//    saveOtp(email, otp);

//    try {
//       const info = await transporter.sendMail({
//          from: '"Velora Drive" <veloradrive83@gmail.com>',
//          to: email,
//          subject: "Your OTP Code",
//          text: `Your OTP is: ${otp}`,
//       });

//       console.log("OTP sent:", info.response);
//       res.json({ message: "OTP sent successfully" });
//    } catch (err) {
//       console.error(err);
//       res.status(500).json({ message: "Error sending OTP", error: err });
//    }
// }

export async function sendOtpController(req: Request, res: Response) {
   const { email } = req.body;
   if (!email) return res.status(400).json({ message: "Email required" });

   try {
      const user = await userModel.findOne({ email });
      if (!user) {
         return res.status(404).json({ message: "Email not found " });
      }

      const otp = generateOtp();
      saveOtp(email, otp);

      const info = await transporter.sendMail({
         from: '"Velora Drive" <veloradrive83@gmail.com>',
         to: email,
         subject: "Your OTP Code",
         text: `Your OTP is: ${otp}`,
      });

      console.log("OTP sent:", info.response);
      res.json({ message: "OTP sent successfully" });
   } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error sending OTP", error: err });
   }
}

export function verifyOtpController(req: Request, res: Response) {
   const { email, otp } = req.body;
   if (!email || !otp)
      return res.status(400).json({ message: "Email and OTP required" });

   if (verifyOtp(email, otp)) {
      res.json({ message: "OTP verified" });
   } else {
      res.status(400).json({ message: "Invalid OTP" });
   }
}

export async function resetPassword(req: Request, res: Response) {
   const { email, newPassword } = req.body;

   if (!email || !newPassword)
      return res
         .status(400)
         .json({ message: "Email and new password required" });

   try {
      const user = await userModel.findOne({ email });
      if (!user) return res.status(404).json({ message: "User not found" });

      user.password = newPassword;
      await user.save();
      
      res.json({ message: "Password updated successfully" });
   } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error updating password", error: err });
   }
}
