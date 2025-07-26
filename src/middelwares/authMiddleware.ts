import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/config";

export const authenticate = (
   req: Request & { user?: any },
   res: Response,
   next: NextFunction
) => {
   const authHeader = req.headers.authorization;
   console.log("AUTH HEADER:", authHeader); // 👈 log here

   if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("No Bearer Token Found");
      return res.status(401).json({ message: "Unauthorized" });
   }

   const token = authHeader.split(" ")[1];

   try {
      const decoded = jwt.verify(token, config.jwtSecret as string);
      console.log("DECODED:", decoded); // 👈 log here
      req.user = decoded;
      next();
   } catch (err) {
      console.log("JWT VERIFY ERROR:", err);
      return res.status(401).json({ message: "Invalid token" });
   }
};
