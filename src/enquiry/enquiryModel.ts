import mongoose, { Schema, Document } from "mongoose";

export interface IEnquiry extends Document {
  firstName: string;
  lastName: string;
  email: string;
  mobileNo: string;
  message: string;
}

const enquirySchema: Schema = new Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    mobileNo: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

export const EnquiryModel = mongoose.model<IEnquiry>("Enquiry", enquirySchema);
