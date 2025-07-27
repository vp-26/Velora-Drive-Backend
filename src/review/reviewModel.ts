import mongoose from "mongoose";
import { IReview } from "./reviewTypes";

const reviewSchema = new mongoose.Schema<IReview>(
   {
      carId: { type: String, required: true },
      userId: { type: String, required: true },
      rating: { type: Number, required: true, min: 1, max: 5 },
      comment: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
   },
   {
      timestamps: true,
      toJSON: {
         transform: function (_doc, ret: any) {
            delete ret._id;
            delete ret.__v;

            return ret;
         },
      },
   }
);

const reviewModel = mongoose.model<IReview>("Review", reviewSchema);
export default reviewModel;
