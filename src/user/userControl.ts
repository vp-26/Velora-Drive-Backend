import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import bcrypt from "bcrypt";
import userModel from "./userModel";
import { sign } from "jsonwebtoken";
import { config } from "../config/config";
import Counter from "../middelwares/counterModel";
import path from "path";
import cloudinary from "../config/cloudinary";
import fs from "fs/promises";
import multer from "multer";
import { Message } from "twilio/lib/twiml/MessagingResponse";

// Configure multer for file uploads
const storage = multer.diskStorage({
   destination: function (req, file, cb) {
      const uploadPath = path.resolve(__dirname, "../../public/data/uploads");
      // Ensure directory exists
      fs.mkdir(uploadPath, { recursive: true })
         .then(() => cb(null, uploadPath))
         .catch((err) => cb(err, uploadPath));
   },
   filename: function (req, file, cb) {
      // Create unique filename
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(
         null,
         file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
      );
   },
});

export const upload = multer({
   storage: storage,
   limits: { fileSize: 3e7 }, // 30MB
   fileFilter: (req, file, cb) => {
      // Check file types
      if (file.mimetype.startsWith("image/")) {
         cb(null, true);
      } else {
         cb(new Error("Only image files are allowed!"));
      }
   },
});

// Upload to Cloudinary helper
const uploadToCloudinary = async (
   file: Express.Multer.File
): Promise<string> => {
   try {
      console.log("Uploading file to Cloudinary:", file.filename);

      const filePath = path.resolve(
         __dirname,
         "../../public/data/uploads",
         file.filename
      );

      // Check if file exists
      try {
         await fs.access(filePath);
      } catch (error) {
         console.error("File does not exist:", filePath);
         throw new Error("File not found for upload");
      }

      const imageType = file.mimetype.split("/").pop();

      const result = await cloudinary.uploader.upload(filePath, {
         folder: "personal-detail",
         public_id: file.filename,
         format: imageType,
      });

      console.log("Cloudinary upload successful:", result.secure_url);

      // Clean up: delete the temporary file after upload
      try {
         await fs.unlink(filePath);
         console.log("Temporary file deleted:", filePath);
      } catch (cleanupError) {
         console.error("Error deleting temporary file:", cleanupError);
      }

      return result.secure_url;
   } catch (error) {
      console.error("Cloudinary upload error:", error);
      throw error;
   }
};

// Register - FIXED FILE UPLOAD HANDLING
export const createUser = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { name, mobileNo, email, password, dob } = req.body;

   if (!name || !mobileNo || !email || !password || !dob) {
      return res?.status(400).json({
         message: "All fields are required",
         result: false,
      });
   }

   try {
      // check email already exists
      const useremail = await userModel.findOne({ email }).lean();
      if (useremail) {
         return res.status(400).json({
            result: false,
            message: "Email already exists",
         });
      }

      // check number already exists
      const usernumber = await userModel.findOne({ mobileNo }).lean();
      if (usernumber) {
         return res.status(400).json({
            result: false,
            message: "Number already exists",
         });
      }

      // counter increment
      const counter = await Counter.findByIdAndUpdate(
         { _id: "userId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      if (!counter) {
         console.error("Counter not found or failed to create");
         return res.status(400).json({
            message: "Counter error",
            result: false,
         });
      }


      // Handle file uploads to Cloudinary - DEBUGGING ADDED
      const files = req.files as {
         [fieldname: string]: Express.Multer.File[];
      };

      console.log("Received files:", files);
      console.log("Request body:", req.body);


      // Get all files from request
      const uploadedFiles: Express.Multer.File[] = [];
      if (files) {
         Object.keys(files).forEach((key) => {
            uploadedFiles.push(...files[key]);
         });
      }

      console.log("All uploaded files:", uploadedFiles);

      // Find files by their field names
      const aadhaarFile = uploadedFiles.find(
         (file) => file.fieldname === "aadhaarPhoto"
      );
      const licenceFile = uploadedFiles.find(
         (file) => file.fieldname === "licencePhoto"
      );
      const customerFile = uploadedFiles.find(
         (file) => file.fieldname === "customerPhoto"
      );

      console.log(
         "Found files - Aadhaar:",
         aadhaarFile,
         "Licence:",
         licenceFile,
         "Customer:",
         customerFile
      );

      let aadhaarPhoto = "";
      let licencePhoto = "";
      let customerPhoto = "";

      // Upload files
      if (aadhaarFile) {
         aadhaarPhoto = await uploadToCloudinary(aadhaarFile);
      } else {
         return res.status(400).json({
            message: "Aadhaar photo is required",
            result: false,
         });
      }

      if (licenceFile) {
         licencePhoto = await uploadToCloudinary(licenceFile);
      } else {
         return res.status(400).json({
            message: "Licence photo is required",
            result: false,
         });
      }

      if (customerFile) {
         customerPhoto = await uploadToCloudinary(customerFile);
      } else {
         return res.status(400).json({
            message: "Customer photo is required",
            result: false,
         });
      }
      const newUser = await userModel.create({
         userId: counter.seq,
         name,
         mobileNo,
         email,
         dob,
         aadhaarPhoto,
         licencePhoto,
         customerPhoto,
         password,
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
      return res.status(400).json({
         message: "Error creating user",
         result: false,
      });
   }
};

// Update
export const updateUser = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { userId } = req.params;
   const { name, mobileNo, email, dob } = req.body;

   if (!userId) {
      return next(createHttpError(400, "User ID is required"));
   }

   try {
      // Find the user to update
      const existingUser = await userModel
         .findOne({ userId: Number(userId) })
         .lean();
      if (!existingUser) {
         return next(createHttpError(404, "User not found"));
      }

      // Check if email is being changed and if it already exists
      if (email && email !== existingUser.email) {
         const emailExists = await userModel
            .findOne({
               email,
               userId: { $ne: Number(userId) },
            })
            .lean();
         if (emailExists) {
            return next(createHttpError(400, "Email already exists"));
         }
      }

      // Check if mobile number is being changed and if it already exists
      if (mobileNo && mobileNo !== existingUser.mobileNo) {
         const mobileNoExists = await userModel
            .findOne({
               mobileNo,
               userId: { $ne: Number(userId) },
            })
            .lean();
         if (mobileNoExists) {
            return next(createHttpError(400, "Mobile number already exists"));
         }
      }

      // Prepare update data
      const updateData: any = {};
      if (name) updateData.name = name;
      if (mobileNo) updateData.mobileNo = mobileNo;
      if (email) updateData.email = email;
      if (dob) updateData.dob = dob;

      // Handle file uploads if provided
      const files = req.files as {
         [fieldname: string]: Express.Multer.File[];
      };

      console.log("Update received files:", files);

      // Only upload and update the files that are provided
      if (files?.aadhaarPhoto && files.aadhaarPhoto[0]) {
         updateData.aadhaarPhoto = await uploadToCloudinary(
            files.aadhaarPhoto[0]
         );
      }

      if (files?.licencePhoto && files.licencePhoto[0]) {
         updateData.licencePhoto = await uploadToCloudinary(
            files.licencePhoto[0]
         );
      }

      if (files?.customerPhoto && files.customerPhoto[0]) {
         updateData.customerPhoto = await uploadToCloudinary(
            files.customerPhoto[0]
         );
      }

      // Update the user
      const updatedUser = await userModel.findOneAndUpdate(
         { userId: Number(userId) },
         updateData,
         { new: true, runValidators: true }
      );

      res.status(200).json({
         message: "User updated successfully",
         result: true,
         data: updatedUser,
      });
   } catch (err) {
      console.error("User Update Error:", err);
      return next(createHttpError(500, "Error updating user"));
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
      const user = await userModel.findOne({ email }).lean();
      if (!user) return next(createHttpError(400, "User not found."));

    const isMatch = password === user.password;

      if (!isMatch)
         return next(createHttpError(401, "Invalid email or password"));

      const token = sign({ sub: user.userId }, config.jwtSecret as string, {
         expiresIn: "7d",
      });

      res.status(200).json({
         message: "Login successful",
         result: true,
         data: { accessToken: token },
      });
   } catch (err) {
      console.error("Login Error:", err);
      return next(createHttpError(500, "Error during login"));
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

      if (!user) return next(createHttpError(404, "User not found"));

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

// Get All Users
export const getAllUsers = async (
   _req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const users = await userModel.find().lean();
      res.status(200).json({
         message: users.length
            ? "Users fetched successfully"
            : "No users found",
         result: true,
         data: users,
      });
   } catch (err) {
      console.error("GetAllUsers Error:", err);
      return next(createHttpError(500, "Error fetching users"));
   }
};

// Get User by ID
export const getUserById = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { id } = req.params;

   try {
      const user = await userModel.findOne({ userId: Number(id) }).lean();
      if (!user) return next(createHttpError(404, "User not found"));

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

// Get User by Email - with URL decoding
export const getUserByEmail = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   let { email } = req.params;

   console.log("Original email from params:", email);

   // URL decode the email in case it contains encoded characters
   try {
      email = decodeURIComponent(email);
      console.log("Decoded email:", email);
   } catch (error) {
      console.error("Error decoding email:", error);
      return next(createHttpError(400, "Invalid email format"));
   }

   if (!email) {
      return next(createHttpError(400, "Email is required"));
   }

   // Validate email format
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   if (!emailRegex.test(email)) {
      return next(createHttpError(400, "Invalid email format"));
   }

   try {
      const user = await userModel.findOne({ email }).lean();
      console.log("User found:", user);

      if (!user) return next(createHttpError(404, "User not found"));

      // Remove password from response
      const { password, ...userWithoutPassword } = user;

      res.status(200).json({
         message: "User fetched successfully",
         result: true,
         data: userWithoutPassword,
      });
   } catch (err) {
      console.error("GetUserByEmail Error Details:", err);
      return next(createHttpError(500, "Error fetching user"));
   }
};
