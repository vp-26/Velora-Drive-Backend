import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import bcrypt from "bcrypt";
import userModel from "./userModel";
import { sign } from "jsonwebtoken";
import { config } from "../config/config";
import { User } from "./userTypes";
import Counter from "../middelwares/counterModel";

// Register
export const createUser = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { name, userRole, mobileNo, email, password } = req.body;

   if (!name || !userRole || !mobileNo || !email || !password) {
      return next(createHttpError(400, "All fields are required"));
   }

   try {
      const useremail = await userModel.findOne({ email });
      if (useremail) return next(createHttpError(400, "Email already exists"));

      const usernumber = await userModel.findOne({ mobileNo });
      if (usernumber)
         return next(createHttpError(400, "Number already exists"));

      // Get next userId from counter
      const counter = await Counter.findByIdAndUpdate(
         { _id: "userId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      if (!counter) {
         console.error("Counter not found or failed to create");
         return next(createHttpError(500, "Counter error"));
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await userModel.create({
         userId: counter?.seq,
         name,
         userRole,
         mobileNo,
         email,
         password: hashedPassword,
      });

      const token = sign({ sub: newUser.userId }, config.jwtSecret as string, {
         expiresIn: "7d",
      });

      res.status(201).json({ accessToken: token });
   } catch (err) {
      console.error("User Create Error:", err);
      return next(createHttpError(500, "Error creating user"));
   }
};

// Login
export const loginUser = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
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
      const token = sign({ sub: user.userId }, config.jwtSecret as string, {
         expiresIn: "7d",
      });

      res.status(201).json({ accessToken: token });
   } catch (err) {
      return next(createHttpError(500, "Error while singing jwt user."));
   }
};

// Update
export const updateUser = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { id } = req.params;
   const { name, userRole, mobileNo, email, password } = req.body;

   try {
      const user = await userModel.findOne({ userId: Number(id) });
      if (!user) {
         return next(createHttpError(404, "User not found"));
      }

      if (email && email !== user.email) {
         const existingEmail = await userModel.findOne({ email });
         if (existingEmail) {
            return next(createHttpError(400, "Email already in use"));
         }
      }

      if (mobileNo && mobileNo !== user.mobileNo) {
         const existingMobile = await userModel.findOne({ mobileNo });
         if (existingMobile) {
            return next(createHttpError(400, "Mobile number already in use"));
         }
      }

      user.name = name ?? user.name;
      user.userRole = userRole ?? user.userRole;
      user.mobileNo = mobileNo ?? user.mobileNo;
      user.email = email ?? user.email;

      if (password) {
         const hashedPassword = await bcrypt.hash(password, 10);
         user.password = hashedPassword;
      }

      await user.save();
      res.status(200).json({ message: "User updated successfully" });
   } catch (err) {
      console.error("Update Error:", err);
      return next(createHttpError(500, "Error updating user"));
   }
};

// Delete
export const deleteUser = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { id } = req.params;

   try {
      const user = await userModel.findOneAndDelete({ userId: Number(id) });

      if (!user) {
         return next(createHttpError(404, "User not found"));
      }

      res.status(200).json({ message: "User deleted successfully" });
   } catch (err) {
      console.error("Delete Error:", err);
      return next(createHttpError(500, "Error deleting user"));
   }
};

// getAllUsers
export const getAllUsers = async (
   _req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const users = await userModel.find().select("-password");
      res.json(users);
   } catch (err) {
      return next(createHttpError(500, "Error fetching users"));
   }
};

// getUserbyid
export const getUserById = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { id } = req.params;

   try {
      const user = await userModel
         .findOne({ userId: Number(id) })
         .select("-password");

      if (!user) {
         return next(createHttpError(404, "User not found"));
      }

      res.status(200).json(user);
   } catch (err) {
      console.error("GetUserById Error:", err);
      return next(createHttpError(500, "Error fetching user"));
   }
};
