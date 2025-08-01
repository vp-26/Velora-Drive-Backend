import express from "express";
import {
  addCarModel,
  getAllCarModels,
  getModelsByBrandId,
  deleteCarModelById,
} from "./carmodelControl";

const carModelRouter = express.Router();

carModelRouter.post("/addModel", addCarModel);
carModelRouter.get("/getAllModels", getAllCarModels);
carModelRouter.get("/getModelsByBrand/:brandId", getModelsByBrandId);
carModelRouter.delete("/deleteModel/:id", deleteCarModelById);

export default carModelRouter;
