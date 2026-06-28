import { Request, Response, NextFunction } from "express";
import path from "path";
import cloudinary from "../config/cloudinary";
import carModel from "./carModel";
import Counter from "../middelwares/counterModel";

// CREATE
export const createCar = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const file = req.file;
      if (!file) return res.status(400).json({ error: "Image required" });

      const {
         brandId,
         modelId,
         doors,
         passengers,
         transmission,
         airCondition,
         petrolVehicle,
         sunroof,
         rentalPricing,
         insurance,
         isActive,
      } = req.body;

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

      // Generate carId
      const counter = await Counter.findByIdAndUpdate(
         { _id: "carId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );
      const carId = counter?.seq || 1;

      const parsedPricing =
         typeof rentalPricing === "string"
            ? JSON.parse(rentalPricing)
            : rentalPricing;

      const newCar = new carModel({
         carId,
         brandId: Number(brandId),
         modelId: Number(modelId),
         image: result.secure_url,
         doors: Number(doors),
         passengers: Number(passengers),
         transmission,
         airCondition: airCondition === "true" || airCondition === true,
         petrolVehicle: petrolVehicle === "true" || petrolVehicle === true,
         sunroof: sunroof === "true" || sunroof === true,
         insurance: insurance === "true" || insurance === true,
         rentalPricing: parsedPricing || [],
         isActive: isActive !== undefined ? isActive : true,
      });

      await newCar.save();

      res.status(201).json({
         result: true,
         message: "Car created",
         data: [newCar],
      });
   } catch (err) {
      console.error("Car creation failed:", err);
      next(err); // if you use error handler middleware
   }
};

// UPDATE
export const updateCar = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const {
         carId,
         brandId,
         modelId,
         doors,
         passengers,
         transmission,
         airCondition,
         petrolVehicle,
         sunroof,
         rentalPricing,
         insurance,
         isActive,
      } = req.body;

      if (!carId) {
         return res.status(400).json({
            message: "carId is required",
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
         brandId: brandId !== undefined ? Number(brandId) : car.brandId,
         modelId: modelId !== undefined ? Number(modelId) : car.modelId,
         image,
         doors: doors !== undefined ? Number(doors) : car.doors,
         passengers:
            passengers !== undefined ? Number(passengers) : car.passengers,
         transmission: transmission || car.transmission,
         airCondition: airCondition === "true" || airCondition === true,
         petrolVehicle: petrolVehicle === "true" || petrolVehicle === true,
         sunroof: sunroof === "true" || sunroof === true,
         insurance: insurance === "true" || insurance === true,
         rentalPricing: parsedPricing || car.rentalPricing,
         isActive: isActive !== undefined ? isActive : car.isActive,
      });

      await car.save();

      res.status(200).json({
         message: "Car updated successfully",
         result: true,
         data: [car],
      });
   } catch (err) {
      console.error("Update error:", err);
      next(err);
   }
};

// GET ALL
export const getAllCars = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const cars = await carModel.find().lean();
      res.status(200).json({
         message: "All cars fetched",
         result: true,
         data: cars,
      });
   } catch (error) {
      next(error);
   }
};

// GET by carId
export const getCarById = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { id } = req.params;
      const car = await carModel.findOne({ carId: Number(id) }).lean();
      if (!car) {
         return res
            .status(404)
            .json({ message: "Car not found", result: false });
      }
      res.status(200).json({ message: "Car found", result: true, data: car });
   } catch (error) {
      next(error);
   }
};

// DELETE by carId
export const deleteCar = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { id } = req.params;
      const deleted = await carModel.findOneAndDelete({ carId: Number(id) });
      if (!deleted) {
         return res
            .status(404)
            .json({ message: "Car not found", result: false });
      }
      res.status(200).json({ message: "Car deleted", result: true });
   } catch (error) {
      next(error);
   }
};

// GET cars by locationId
export const getCarsByLocation = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { locationId } = req.params;
      const cars = await carModel.find({ locationId }).lean();
      res.status(200).json({
         message: "Cars fetched",
         result: true,
         data: cars,
      });
   } catch (error) {
      next(error);
   }
};

// SEARCH cars by location name (example assumes you have locationName in car schema)
export const searchCarsByLocation = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { search } = req.query;
      if (!search || typeof search !== "string") {
         return res.status(400).json({
            message: "Search query is required and must be a string",
            result: false,
            data: [],
         });
      }
      const regex = new RegExp(search, "i");
      // Assuming you have locationName field in car or you join with location collection
      const cars = await carModel.find({ locationName: regex }).lean();
      res.status(200).json({ message: "Cars found", result: true, data: cars });
   } catch (error) {
      next(error);
   }
};

// GET cars by brandId
export const getCarsByBrandId = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { brandId } = req.params;

      if (!brandId) {
         return res.status(400).json({
            message: "brandId is required",
            result: false,
            data: [],
         });
      }

      const cars = await carModel.find({ brandId: Number(brandId) }).lean();

      res.status(200).json({
         message: "Cars fetched by brandId",
         result: true,
         data: cars,
      });
   } catch (error) {
      next(error);
   }
};

// getCarsByModelId
export const getCarsByModelId = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { modelId } = req.params;
      const cars = await carModel.find({ modelId: modelId });
      res.status(200).json({
         success: true,
         data: cars,
      });
   } catch (error) {
      next(error);
   }
};
