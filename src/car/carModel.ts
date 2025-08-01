// import mongoose from "mongoose";
// import { Car } from "./carTypes";

// const carSchema = new mongoose.Schema<Car>(
//    {
//       ownerId: {
//          type: Number,
//          required: true,
//       },
//       carId: {
//          type: Number,
//          required: true,
//          unique: true,
//       },
//       carName: {
//          type: String,
//          required: true,
//       },
//       carBrand: {
//          type: String,
//          required: true,
//       },
//       location: {
//          type: String,
//          required: true,
//       },
//       carNumber: {
//          type: String,
//          required: true,
//       },
//       description: {
//          type: String,
//          required: true,
//       },
//       image: {
//          type: String,
//          required: true,
//       },
//    },
//    {
//       timestamps: true,
//       toJSON: {
//          transform: function (_doc, ret: any) {
//             delete ret._id;
//             delete ret.__v;
//             return ret;
//          },
//       },
//    }
// );

// export default mongoose.model<Car>("Car", carSchema);

import mongoose from "mongoose";
import { Car } from "./carTypes";

const carSchema = new mongoose.Schema<Car>(
   {
      ownerId: {
         type: Number,
         required: true,
      },
      carId: {
         type: Number,
         required: true,
         unique: true,
      },
      carName: {
         type: String,
         required: true,
      },
      carBrand: {
         type: String,
         required: true,
      },
      locationId: {
         type: String,
         required: true,
      },
      carNumber: {
         type: String,
         required: true,
      },
      description: {
         type: String,
         required: true,
      },
      image: {
         type: String,
         required: true,
      },
      doors: {
         type: Number,
         required: true,
      },
      passengers: {
         type: Number,
         required: true,
      },
      transmission: {
         type: String,
         required: true,
      },
      luggage: {
         type: Number,
         required: true,
      },
      airCondition: {
         type: Boolean,
         required: true,
      },
      petrolVehicle: {
         type: Boolean,
         required: true,
      },
      sunroof: {
         type: Boolean,
         required: true,
      },
      carType: {
         type: String, 
         required: true 
      },
      insurance: { 
         type: Boolean, 
         required: true 
      },
      rentalPricing: [
         {
            rentalPeriod: {
               type: String,
               required: true,
            },
            mileageLimit: {
               type: String,
               required: true,
            },
            rentalCost: {
               type: String,
               required: true,
            },
         },
      ],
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

export default mongoose.model<Car>("Car", carSchema);
