import { Request, Response } from "express";
import { EnquiryModel } from "./enquiryModel";

// Create Enquiry
export async function createEnquiry(req: Request, res: Response) {
   const { firstName, lastName, email, mobileNo, message } = req.body;

   if (!firstName || !lastName || !email || !mobileNo || !message) {
      return res.status(400).json({ message: "All fields are required" });
   }

   try {
      const enquiry = new EnquiryModel({
         firstName,
         lastName,
         email,
         mobileNo,
         message,
      });

      await enquiry.save();
      res.status(201).json({
         message: "Enquiry submitted successfully",
         enquiry,
      });
   } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error saving enquiry", error: err });
   }
}

// Get All Enquiries
export async function getEnquiries(req: Request, res: Response) {
   try {
      const enquiries = await EnquiryModel.find().sort({ createdAt: -1 });
      res.json({
         success: true,
         message: "Enquiries fetched successfully",
         data: enquiries,
      });
   } catch (err) {
      console.error(err);
      res.status(500).json({
         success: false,
         message: "Error fetching enquiries",
         error: err,
      });
   }
}
