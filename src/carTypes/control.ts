import { Request, Response, NextFunction } from "express";
import CarTypeModel from "./model";
import Counter from "../middelwares/counterModel";

export const addCarType = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const { name } = req.body;

      if (!name) {
         return res.status(400).json({
            message: "Car type name is required",
            result: false,
            data: [],
         });
      }

      const counter = await Counter.findOneAndUpdate(
         { _id: "typeId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const newType = new CarTypeModel({
         typeId: counter?.seq || 1,
         name,
      });

      await newType.save();

      res.status(201).json({
         message: "Car type added successfully",
         result: true,
         data: newType,
      });
   } catch (error) {
      console.error("Type creation failed:", error);
      res.status(500).json({
         message: "Failed to add car type",
         result: false,
         data: [],
      });
   }
};

// Get all car types
export const getAllCarTypes = async (
   _req: Request,
   res: Response,
   _next: NextFunction
) => {
   try {
      const types = await CarTypeModel.find().lean();
      res.status(200).json({
         message: "All car types fetched",
         result: true,
         data: types,
      });
   } catch (error) {
      console.error("Fetching all car types failed:", error);
      res.status(500).json({
         message: "Failed to fetch car types",
         result: false,
         data: [],
      });
   }
};

// Delete car type by typeId
export const deleteCarTypeById = async (
   req: Request,
   res: Response,
   _next: NextFunction
) => {
   try {
      const { id } = req.params;
      const deleted = await CarTypeModel.findOneAndDelete({
         typeId: Number(id),
      });

      if (!deleted) {
         return res.status(404).json({
            message: "Car type not found",
            result: false,
            data: [],
         });
      }

      res.status(200).json({
         message: "Car type deleted successfully",
         result: true,
         data: deleted,
      });
   } catch (error) {
      console.error("Deleting car type failed:", error);
      res.status(500).json({
         message: "Failed to delete car type",
         result: false,
         data: [],
      });
   }
};
