import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import bcrypt from "bcrypt";
import userModel from "./userModel";
import { sign } from "jsonwebtoken";
import { config } from "../config/config";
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

      res.status(201).json({
         message: "User created successfully",
         result: true,
         data: { accessToken: token },
      });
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

   try {
      const user = await userModel.findOne({ email: email });
      if (!user) {
         return next(createHttpError(400, "User not found."));
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
         return next(createHttpError(401, "Invalid email or password"));
      }

      const token = sign({ sub: user.userId }, config.jwtSecret as string, {
         expiresIn: "7d",
      });

      res.status(201).json({
         message: "Login successful",
         result: true,
         data: { accessToken: token },
      });
   } catch (err) {
      console.error("Login Error:", err);
      return next(createHttpError(500, "Error during login"));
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
      user.name = name ?? user.name;
      user.userRole = userRole ?? user.userRole;
      user.mobileNo = mobileNo ?? user.mobileNo;
      user.email = email ?? user.email;

      if (password) {
         const hashedPassword = await bcrypt.hash(password, 10);
         user.password = hashedPassword;  
      }

      await user.save();

      res.status(200).json({
         message: "User updated successfully",
         result: true,
         data: null,
      });
   } catch (err) {
      console.error("Update Error:", err);
      return next(createHttpError(500, "Error updating user"));
   }
};

// export const updateUser = async (
//    req: Request,
//    res: Response,
//    next: NextFunction
// ) => {
//    const { userId, name, userRole, mobileNo, email, password } = req.body;

//    if (!userId) {
//       return next(createHttpError(400, "User ID is required"));
//    }

//    try {
//       const user = await userModel.findOne({ userId: Number(userId) }); 
//       if (!user) {
//          return next(createHttpError(404, "User not found"));
//       }

//       // Check for email conflict
//       if (email && email !== user.email) {
//          const existingEmail = await userModel.findOne({ email });
//          if (existingEmail) {
//             return next(createHttpError(400, "Email already in use"));
//          }
//       }

//       // Update fields conditionally
//       user.name = name ?? user.name;
//       user.userRole = userRole ?? user.userRole;
//       user.mobileNo = mobileNo ?? user.mobileNo;
//       user.email = email ?? user.email;

//       if (password) {
//          const hashedPassword = await bcrypt.hash(password, 10);
//          user.password = hashedPassword;
//       }

//       await user.save();

//       res.status(200).json({
//          message: "User updated successfully",
//          result: true,
//          data: user,
//       });
//    } catch (err) {
//       console.error("Update Error:", err);
//       return next(createHttpError(500, "Error updating user"));
//    }
// };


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

      res.status(200).json({
         message: "User deleted successfully",
         result: true,
         data: null,
      });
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
      const users = await userModel.find();
      res.json({
         message: users.length
            ? "Users fetched successfully"
            : "No users found",
         result: true,
         data: users,
      });
   } catch (err) {
      return next(createHttpError(500, "Error fetching users"));
   }
};

// getUserById
export const getUserById = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { id } = req.params;

   try {
      const user = await userModel.findOne({ userId: Number(id) });

      if (!user) {
         return next(createHttpError(404, "User not found"));
      }

      res.status(200).json({
         message: "User fetched successfully",
         result: true,
         data: user,
      });
   } catch (err) {
      console.error("GetUserById Error:", err);
      return next(createHttpError(500, "Error fetching user"));
   }
};
