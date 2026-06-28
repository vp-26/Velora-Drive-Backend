import express from "express";
import { addCarBrand, getAllBrands, deleteBrandById, getBrandByBrandId } from "./brandControl";

const brandRouter = express.Router();

brandRouter.post("/addBrand", addCarBrand);
brandRouter.get("/getAllBrands", getAllBrands);
brandRouter.delete("/deleteBrand/:id", deleteBrandById);
brandRouter.get("/getbrandsBybrandId/:id", getBrandByBrandId);
export default brandRouter;
