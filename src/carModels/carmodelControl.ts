import { Request, Response, NextFunction } from "express";
import carModelModel from "./carmodelModel";
import Counter from "../middelwares/counterModel";

// ✅ Add a new car model
export const addCarModel = async (req: Request, res: Response, next: NextFunction) => {
   try {
      const { modelName, brandId } = req.body;

      if (!modelName || !brandId) {
         return res.status(400).json({ message: "modelName and brandId are required" });
      }

      // ✅ Use _id: "modelId" in counter
      const counter = await Counter.findOneAndUpdate(
         { _id: "modelId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const newModel = new carModelModel({
         modelId: counter?.seq || 1,
         name: modelName,
         brandId: Number(brandId),
      });

      await newModel.save();

      res.status(201).json({ message: "Car model added", data: newModel });
   } catch (error) {
      console.error("Model creation failed:", error);
      res.status(500).json({ message: "Failed to add model", error });
   }
};

// ✅ Get all car models
export const getAllCarModels = async (_req: Request, res: Response, next: NextFunction) => {
   try {
      const models = await carModelModel.find().lean();
      res.status(200).json({ message: "Car models fetched", data: models });
   } catch (error) {
      next(error);
   }
};

// ✅ Get car models by brandId
export const getModelsByBrandId = async (req: Request, res: Response, next: NextFunction) => {
   try {
      const { brandId } = req.params;

      if (!brandId) {
         return res.status(400).json({ message: "brandId is required" });
      }

      const models = await carModelModel.find({ brandId: Number(brandId) }).lean();
      res.status(200).json({ message: "Models fetched", data: models });
   } catch (error) {
      next(error);
   }
};

// ✅ Delete car model by modelId
export const deleteCarModelById = async (req: Request, res: Response, next: NextFunction) => {
   try {
      const { id } = req.params;

      await carModelModel.findOneAndDelete({ modelId: Number(id) });
      res.status(200).json({ message: "Model deleted" });
   } catch (error) {
      next(error);
   }
};
