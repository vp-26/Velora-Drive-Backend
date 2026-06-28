import { Request, Response, NextFunction } from "express";
import carModelModel from "./carmodelModel";
import Counter from "../middelwares/counterModel";

// Add a new car model
export const addCarModel = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { modelName, brandId, typeId } = req.body;

      if (!modelName || !brandId || !typeId) {
         return res.status(400).json({
            message: "modelName, brandId, and typeId are required",
            result: false,
            data: [],
         });
      }

      const existingModel = await carModelModel.findOne({
         name: modelName.trim(),
         brandId: Number(brandId),
         typeId: Number(typeId),
      });

      if (existingModel) {
         return res.status(409).json({
            message:
               "This car model with the same brand and type already exists",
            result: false,
            data: [],
         });
      }

      const counter = await Counter.findOneAndUpdate(
         { _id: "modelId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const newModel = new carModelModel({
         modelId: counter?.seq || 1,
         name: modelName,
         brandId: Number(brandId),
         typeId: Number(typeId),
      });

      await newModel.save();

      res.status(201).json({
         message: "Car model added successfully",
         result: true,
         data: newModel,
      });
   } catch (error) {
      console.error("Model creation failed:", error);
      res.status(500).json({
         message: "Failed to add model",
         result: false,
         data: [],
      });
   }
};

// Get all car models
export const getAllCarModels = async (
   _req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const models = await carModelModel.find().lean();
      res.status(200).json({
         message: "All car models fetched",
         result: true,
         data: models,
      });
   } catch (error) {
      console.error("Fetching all car models failed:", error);
      res.status(500).json({
         message: "Failed to fetch car models",
         result: false,
         data: [],
      });
   }
};

// Get car models by brandId
export const getModelsByBrandId = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { brandId } = req.params;

      if (!brandId) {
         return res.status(400).json({
            message: "brand Id is required",
            result: false,
            data: [],
         });
      }

      const models = await carModelModel
         .find({ brandId: Number(brandId) })
         .lean();
      res.status(200).json({
         message: `Models fetched for brandId ${brandId}`,
         result: true,
         data: models,
      });
   } catch (error) {
      console.error("Fetching models by brandId failed:", error);
      res.status(500).json({
         message: "Failed to fetch models by brandId",
         result: false,
         data: [],
      });
   }
};

// Delete car model by modelId
export const deleteCarModelById = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { id } = req.params;
      const deleted = await carModelModel.findOneAndDelete({
         modelId: Number(id),
      });

      if (!deleted) {
         return res.status(404).json({
            message: "Car model not found",
            result: false,
            data: [],
         });
      }

      res.status(200).json({
         message: "Car model deleted successfully",
         result: true,
         data: deleted,
      });
   } catch (error) {
      console.error("Deleting car model failed:", error);
      res.status(500).json({
         message: "Failed to delete car model",
         result: false,
         data: [],
      });
   }
};


// Get car model by modelId
export const getModelByModelId = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { id } = req.params;

      if (!id) {
         return res.status(400).json({
            message: "modelId is required",
            result: false,
            data: [],
         });
      }

      const model = await carModelModel.findOne({ modelId: Number(id) }).lean();

      if (!model) {
         return res.status(404).json({
            message: "Car model not found",
            result: false,
            data: [],
         });
      }

      res.status(200).json({
         message: "Car model fetched successfully",
         result: true,
         data: model,
      });
   } catch (error) {
      console.error("Fetching model by modelId failed:", error);
      res.status(500).json({
         message: "Failed to fetch car model",
         result: false,
         data: [],
      });
   }
};
