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
   console.log("File:", req.file);

   try {
      const file = req.file;
      if (!file) return res.status(400).json({ error: "Image required" });

      const {
         carName,
         carBrand,
         locationId,
         carNumber,
         description,
         ownerId,
         doors,
         passengers,
         transmission,
         luggage,
         airCondition,
         petrolVehicle,
         sunroof,
         rentalPricing,
      } = req.body;

      const existingCar = await carModel.findOne({ carNumber });
      if (existingCar) {
         if (
            existingCar.carBrand === carBrand &&
            existingCar.carName === carName
         ) {
            return res.status(400).json({
               error: "Car with the same number, brand, and name already exists",
            });
         } else {
            return res.status(400).json({
               error: "Car number already exists with different brand or name",
            });
         }
      }

      // Upload image
      let image = "";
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
      image = result.secure_url;

      // Generate carId
      const counter = await Counter.findByIdAndUpdate(
         { _id: "carId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );
      const carId = counter?.seq || 1;

      // Parse rentalPricing
      const parsedPricing =
         typeof rentalPricing === "string"
            ? JSON.parse(rentalPricing)
            : rentalPricing;

      const newCar = new carModel({
         carId,
         carName,
         carBrand,
         locationId,
         carNumber,
         description,
         ownerId: Number(ownerId),
         image,
         doors: Number(doors),
         passengers: Number(passengers),
         transmission,
         luggage: Number(luggage),
         airCondition: airCondition === "true" || airCondition === true,
         petrolVehicle: petrolVehicle === "true" || petrolVehicle === true,
         sunroof: sunroof === "true" || sunroof === true,
         rentalPricing: parsedPricing || [],
      });
      await newCar.save();
      res.status(201).json({
         result: true,
         message: "Car created",
         data: [newCar],
      });
   } catch (err) {
      console.error("Car creation failed:", err);
      res.status(500).json({
         result: false,
         message: "Car creation failed",
         data: [],
      });
   }
};

// UPDATE
export const updateCar = async (req: Request, res: Response) => {
   try {
      const {
         carId,
         carName,
         carBrand,
         locationId,
         carNumber,
         description,
         ownerId,
         doors,
         passengers,
         transmission,
         luggage,
         airCondition,
         petrolVehicle,
         sunroof,
         rentalPricing,
      } = req.body;

      if (!carId || !ownerId) {
         return res.status(400).json({
            message: "carId and ownerId are required",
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

      if (carNumber && carNumber !== car.carNumber) {
         const existingCar = await carModel.findOne({
            carNumber,
            carId: { $ne: Number(carId) },
         });

         if (existingCar) {
            return res.status(400).json({
               message: "Another car with this car number already exists",
               result: false,
               data: [],
            });
         }
      }

      let image = car.image;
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
         image = result.secure_url;
      }

      const parsedPricing =
         typeof rentalPricing === "string"
            ? JSON.parse(rentalPricing)
            : rentalPricing;

      Object.assign(car, {
         carName: carName || car.carName,
         carBrand: carBrand || car.carBrand,
         locationId: locationId || car.locationId,
         carNumber: carNumber || car.carNumber,
         description: description || car.description,
         image,
         ownerId: Number(ownerId),
         doors: doors !== undefined ? Number(doors) : car.doors,
         passengers:
            passengers !== undefined ? Number(passengers) : car.passengers,
         transmission: transmission || car.transmission,
         luggage: luggage !== undefined ? Number(luggage) : car.luggage,
         airCondition: airCondition === "true" || airCondition === true,
         petrolVehicle: petrolVehicle === "true" || petrolVehicle === true,
         sunroof: sunroof === "true" || sunroof === true,
         rentalPricing: parsedPricing || car.rentalPricing,
      });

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

export const getAllCars = async (req: Request, res: Response) => {
   try {
      const cars = await carModel.find();
      res.status(200).json({
         message: "All cars fetched",
         result: true,
         data: cars,
      });
   } catch (error) {
      res.status(500).json({
         message: "Failed to fetch cars",
         result: false,
         error,
      });
   }
};

// Example: getCarById
export const getCarById = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      const car = await carModel.findOne({ carId: Number(id) });
      if (!car)
         return res
            .status(404)
            .json({ message: "Car not found", result: false });
      res.status(200).json({ message: "Car found", result: true, data: car });
   } catch (error) {
      res.status(500).json({
         message: "Error fetching car",
         result: false,
         error,
      });
   }
};

// Delete
export const deleteCar = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      await carModel.deleteOne({ carId: Number(id) });
      res.status(200).json({ message: "Car deleted", result: true });
   } catch (error) {
      res.status(500).json({
         message: "Error deleting car",
         result: false,
         error,
      });
   }
};

// Get all cars by ownerId
export const getCarsByOwnerId = async (req: Request, res: Response) => {
   const { ownerId } = req.params;
   const cars = await carModel.find({ ownerId: Number(ownerId) });
   res.json({ message: "Cars fetched", result: true, data: cars });
};

// Get all cars by location
export const getCarsByLocation = async (req: Request, res: Response) => {
   const { locationId } = req.params;
   const cars = await carModel.find({ locationId });
   res.json({ message: "Cars fetched", result: true, data: cars });
};

// Search cars by partial location name
export const searchCarsByLocation = async (req: Request, res: Response) => {
   const { search } = req.query;
   const regex = new RegExp(String(search), "i");
   const cars = await carModel.find({ locationId: regex });
   res.json({ message: "Cars found", result: true, data: cars });
};
