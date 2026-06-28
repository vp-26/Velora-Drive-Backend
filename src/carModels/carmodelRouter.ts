import express from "express";
import {
  addCarModel,
  getAllCarModels,
  getModelsByBrandId,
  getModelByModelId,
  deleteCarModelById,
} from "./carmodelControl";

const carModelRouter = express.Router();

carModelRouter.post("/addModel", addCarModel);
carModelRouter.get("/getAllModels", getAllCarModels);
carModelRouter.get("/getModelsByBrand/:brandId", getModelsByBrandId);
carModelRouter.get("/getModelById/:id", getModelByModelId);
carModelRouter.delete("/deleteModel/:id", deleteCarModelById);

export default carModelRouter;
