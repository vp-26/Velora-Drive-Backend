import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { config } from "../config/config";
import nodemailer from "nodemailer";

const router = express.Router();

const razorpay = new Razorpay({
   key_id: config.key_id,
   key_secret: config.key_secret,
});

router.post("/create-order", async (req, res) => {
   try {
      const options = {
         amount: req.body.amount * 100,
         currency: "INR",
         receipt: `receipt_${Date.now()}`,
      };
      const order = await razorpay.orders.create(options);
      res.json(order);
   } catch (err) {
      if (err instanceof Error) {
         res.status(500).send({ error: err.message });
      } else {
         res.status(500).send({ error: "Unknown error" });
      }
   }
});

router.post("/verify-payment", async (req, res) => {
   const { order_id, payment_id, signature,email } = req.body;
   const generatedSignature = crypto
      .createHmac("sha256", "YO13IqvaKvNl6YTUqi1WV4AS")
      .update(order_id + "|" + payment_id)
      .digest("hex");

   // if (generatedSignature === signature) {
   //    res.json({ success: true, message: "Payment verified" });
   // } else {
   //    res.status(400).json({ success: false, message: "Invalid signature" });
   // }

   if (generatedSignature === signature) {
      try {
         const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
               user: "veloradrive83@gmail.com",
               pass: "eqhirtjkaiqdwfde",
            },
         });

         const mailOptions = {
            from: '"Velora Drive" <veloradrive83@gmail.com>',
            to: email,
            subject: "Payment Successful",
            html: `
               <h3>Payment Confirmed!</h3>
               <p>Your payment with ID <strong>${payment_id}</strong> was successful.</p>
               <p>Thank you for your purchase!</p>
            `,
         };

         await transporter.sendMail(mailOptions);

         res.json({
            success: true,
            message: "Payment verified and email sent",
         });
      } catch (err) {
         res.status(500).json({
            success: true,
            message: "Payment verified but email failed",
            error: err,
         });
      }
   } else {
      res.status(400).json({ success: false, message: "Invalid signature" });
   }
});

export default router;
