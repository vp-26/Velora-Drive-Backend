// import { Request, Response } from "express";
// import path from "path";
// import cloudinary from "../config/cloudinary";
// import carModel from "./carModel";

// // CREATE
// export const createCar = async (req: Request, res: Response) => {
//    try {
//       const file = req.file;
//       if (!file) return res.status(400).json({ error: "Image required" });

//       const filePath = path.resolve(
//          __dirname,
//          "../../public/data/uploads",
//          file.filename
//       );

//       const imageType = file.mimetype.split("/").at(-1);
//       const result = await cloudinary.uploader.upload(filePath, {
//          folder: "car-images",
//          filename_override: file.filename,
//          format: imageType,
//       });

//       const { carName, carBrand, location, carNumber, description } = req.body;

//       const newCar = new carModel({
//          carName,
//          carBrand,
//          location,
//          carNumber,
//          description,
//          image: result.secure_url,
//       });

//       await newCar.save();

//       res.status(201).json({ message: "Car created", car: newCar });
//    } catch (err) {
//       console.error(err);
//       res.status(500).json({ error: "Server error" });
//    }
// };

// // READ ALL
// export const getAllCars = async (_req: Request, res: Response) => {
//    try {
//       const cars = await carModel.find();
//       res.json(cars);
//    } catch (err) {
//       res.status(500).json({ error: "Failed to fetch cars" });
//    }
// };

// // READ ONE
// export const getCarById = async (req: Request, res: Response) => {
//    try {
//       const car = await carModel.findById(req.params.id);
//       if (!car) return res.status(404).json({ error: "Car not found" });
//       res.json(car);
//    } catch (err) {
//       res.status(500).json({ error: "Failed to fetch car" });
//    }
// };

// // UPDATE
// export const updateCar = async (req: Request, res: Response) => {
//    try {
//       const car = await carModel.findById(req.params.id);
//       if (!car) return res.status(404).json({ error: "Car not found" });

//       const { carName, carBrand, location, carNumber, description } = req.body;
//       let imageUrl = car.image;

//       if (req.file) {
//          const filePath = path.resolve(
//             __dirname,
//             "../../public/data/uploads",
//             req.file.filename
//          );

//          const imageType = req.file.mimetype.split("/").at(-1);
//          const result = await cloudinary.uploader.upload(filePath, {
//             folder: "car-images",
//             filename_override: req.file.filename,
//             format: imageType,
//          });

//          imageUrl = result.secure_url;
//       }

//       car.carName = carName || car.carName;
//       car.carBrand = carBrand || car.carBrand;
//       car.location = location || car.location;
//       car.carNumber = carNumber || car.carNumber;
//       car.description = description || car.description;
//       car.image = imageUrl;

//       await car.save();
//       res.json({ message: "Car updated", car });
//    } catch (err) {
//       res.status(500).json({ error: "Failed to update" });
//    }
// };

// // DELETE
// export const deleteCar = async (req: Request, res: Response) => {
//    try {
//       const car = await carModel.findByIdAndDelete(req.params.id);
//       if (!car) return res.status(404).json({ error: "Car not found" });

//       res.json({ message: "Car deleted" });
//    } catch (err) {
//       res.status(500).json({ error: "Failed to delete" });
//    }
// };

// Car Controller
import { Request, Response } from "express";
import path from "path";
import cloudinary from "../config/cloudinary";
import carModel from "./carModel";
import Counter from "../middelwares/counterModel";

// CREATE
export const createCar = async (req: Request, res: Response) => {
   try {
      const file = req.file;
      if (!file) return res.status(400).json({ error: "Image required" });

      const { carName, carBrand, location, carNumber, description, ownerId } =
         req.body;

      // Upload Image
      let imageUrl = "";
      try {
         const filePath = path.resolve(
            __dirname,
            "../../public/data/uploads",
            file.filename
         );
         const imageType = file.mimetype.split("/").at(-1);
         const result = await cloudinary.uploader.upload(filePath, {
            folder: "car-images",
            filename_override: file.filename,
            format: imageType,
         });
         imageUrl = result.secure_url;
      } catch (uploadErr) {
         console.error("Image upload failed:", uploadErr);
         return res.status(500).json({ error: "Image upload failed" });
      }

      // Get next numeric carId
      let carId = 1;
      try {
         const counter = await Counter.findByIdAndUpdate(
            { _id: "carId" },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
         );
         carId = counter?.seq || 1;
      } catch (counterErr) {
         console.error("Failed to generate carId:", counterErr);
         return res.status(500).json({ error: "Failed to generate carId" });
      }

      const newCar = new carModel({
         ownerId: Number(ownerId),
         carId,
         carName,
         carBrand,
         location,
         carNumber,
         description,
         image: imageUrl,
      });

      await newCar.save();
      res.status(201).json({ message: "Car created", car: newCar });
   } catch (err) {
      console.error("Car creation failed:", err);
      res.status(500).json({ error: "Car creation failed" });
   }
};

// READ ALL
export const getAllCars = async (_req: Request, res: Response) => {
   try {
      const cars = await carModel.find();
      res.json({ message: "All cars fetched", result: true, data: cars });
   } catch (err) {
      res.status(500).json({
         message: "Failed to fetch cars",
         result: false,
         data: [],
      });
   }
};

// READ ONE
export const getCarById = async (req: Request, res: Response) => {
   try {
      const car = await carModel.findOne({ carId: Number(req.params.id) });
      if (!car)
         return res
            .status(404)
            .json({ message: "Car not found", result: false });
      res.json({ message: "Car fetched", result: true, data: car });
   } catch (err) {
      res.status(500).json({ message: "Failed to fetch car", result: false });
   }
};

// UPDATE
export const updateCar = async (req: Request, res: Response) => {
   try {
      const {
         carId,
         carName,
         carBrand,
         location,
         carNumber,
         description,
         ownerId,
      } = req.body;

      if (!carId || !ownerId) {
         return res.status(400).json({
            message: "carId and ownerId are required in body",
            result: false,
            data: [],
         });
      }

      const car = await carModel.findOne({ carId: Number(carId) });

      if (!car) {
         return res.status(404).json({
            message: "Car not found",
            result: false,
            data: [],
         });
      }

      let imageUrl = car.image;

      if (req.file) {
         const filePath = path.resolve(
            __dirname,
            "../../public/data/uploads",
            req.file.filename
         );

         const imageType = req.file.mimetype.split("/").at(-1);
         const result = await cloudinary.uploader.upload(filePath, {
            folder: "car-images",
            filename_override: req.file.filename,
            format: imageType,
         });

         imageUrl = result.secure_url;
      }

      // 🔁 Assign values with fallback to existing
      car.carName = carName || car.carName;
      car.carBrand = carBrand || car.carBrand;
      car.location = location || car.location;
      car.carNumber = carNumber || car.carNumber;
      car.description = description || car.description;
      car.image = imageUrl;
      car.ownerId = Number(ownerId);

      await car.save();

      res.status(200).json({
         message: "Car updated successfully",
         result: true,
         data: [car],
      });
   } catch (err) {
      console.error("Update error:", err);
      res.status(500).json({
         message: "Failed to update car",
         result: false,
         data: [],
      });
   }
};

// DELETE
export const deleteCar = async (req: Request, res: Response) => {
   try {
      const car = await carModel.findOneAndDelete({
         carId: Number(req.params.id),
      });
      if (!car)
         return res
            .status(404)
            .json({ message: "Car not found", result: false });

      res.json({ message: "Car deleted", result: true });
   } catch (err) {
      res.status(500).json({ message: "Failed to delete", result: false });
   }
};

// Get Cars by Owner ID
export const getCarsByOwnerId = async (req: Request, res: Response) => {
   try {
      const ownerId = Number(req.params.ownerId);
      const cars = await carModel.find({ ownerId });
      res.json({ message: "Cars by ownerId", result: true, data: cars });
   } catch (err) {
      res.status(500).json({
         message: "Failed to fetch cars by ownerId",
         result: false,
      });
   }
};

// Get Cars by Location
export const getCarsByLocation = async (req: Request, res: Response) => {
   try {
      const location = req.params.location;
      const cars = await carModel.find({ location });
      res.json({ message: "Cars by location", result: true, data: cars });
   } catch (err) {
      res.status(500).json({
         message: "Failed to fetch cars by location",
         result: false,
      });
   }
};

// Search Cars by Location
export const searchCarsByLocation = async (req: Request, res: Response) => {
   try {
      const keyword = req.params.key;
      const cars = await carModel.find({
         location: { $regex: keyword, $options: "i" },
      });
      res.json({ message: "Search results", result: true, data: cars });
   } catch (err) {
      res.status(500).json({
         message: "Failed to search cars by location",
         result: false,
      });
   }
};
