import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import bcrypt from "bcrypt";
import userModel from "./userModel";
import { sign } from "jsonwebtoken";
import { config } from "../config/config";
import { User } from "./userTypes";

const createUser = async (req: Request, res: Response, next: NextFunction) => {
   const { name, userRole, mobileNo, email, password } = req.body;

   // Validation
   if (!name || !userRole || !mobileNo || !email || !password) {
      return next(createHttpError(400, "All fields are required"));
   }

   try {
      // Database Call and Check if user exists
      const useremail = await userModel.findOne({ email });

      if (useremail) {
         return next(
            createHttpError(400, "User already exists with this email.")
         );
      }

      const usernumber = await userModel.findOne({ mobileNo });

      if (usernumber) {
         return next(
            createHttpError(400, "User already exists with this number.")
         );
      }
   } catch (err) {
      return next(createHttpError(500, "Error while getting user."));
   }

   // Hash password
   const hashedPassword = await bcrypt.hash(password, 10);

   let newUser: User;

   try {
      // Create new user
      newUser = await userModel.create({
         name,
         userRole,
         mobileNo,
         email,
         password: hashedPassword,
      });
   } catch (err) {
      console.error("Mongoose Create Error:", err);
      return next(createHttpError(500, "Error while creating user."));
   }

   try {
      // Token JWT
      const token = sign({ sub: newUser._id }, config.jwtSecret as string, {
         expiresIn: "7d",
      });

      // Response
      res.status(201).json({ accessToken: token });
   } catch (err) {
      return next(createHttpError(500, "Error while singing jwt user."));
   }
};

const loginUser = async (req: Request, res: Response, next: NextFunction) => {
   const { email, password } = req.body;

   if (!email || !password) {
      return next(createHttpError(400, "All fields are required"));
   }

   const user = await userModel.findOne({ email: email });
   try {
      if (!user) {
         return next(createHttpError(400, "User not found."));
      }
   } catch (err) {
      return next(createHttpError(500, "Error while getting user."));
   }

   try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
         return next(createHttpError(401, "Invalid email or password"));
      }
   } catch (err) {
      return next(createHttpError(500, "Something went wrong"));
   }

   try {
      const token = sign({ sub: user._id }, config.jwtSecret as string, {
         expiresIn: "7d",
      });

      res.status(201).json({ accessToken: token });
   } catch (err) {
      return next(createHttpError(500, "Error while singing jwt user."));
   }
};
export { createUser, loginUser };
