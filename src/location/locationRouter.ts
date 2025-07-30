import express from "express";
import { getAllLocations, addLocation, deleteLocationById } from "./locationControl";

const locationRouter = express.Router();

locationRouter.get("/getAllLocations", getAllLocations);
locationRouter.post("/addBulkLocations", addLocation);

locationRouter.delete("/deleteLocationById/:id", deleteLocationById);

export default locationRouter;
