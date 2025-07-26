import express from "express";
import {
   getAllLocations,
   addBulkLocations,
   deleteLocationById,
} from "./locationControl";

const locationRouter = express.Router();

locationRouter.get("/getAllLocations", getAllLocations);
locationRouter.post("/addBulkLocations", addBulkLocations);
locationRouter.delete("/deleteLocationById/:id", deleteLocationById); // ❗Now using DELETE method

export default locationRouter;
