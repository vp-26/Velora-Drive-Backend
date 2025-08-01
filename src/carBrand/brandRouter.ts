import express from "express";
import { addCarBrand, getAllBrands, deleteBrandById } from "./brandControl";

const brandRouter = express.Router();

brandRouter.post("/addBrand", addCarBrand);
brandRouter.get("/getAllBrands", getAllBrands);
brandRouter.delete("/deleteBrand/:id", deleteBrandById);

export default brandRouter;
