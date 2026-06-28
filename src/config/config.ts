import { config as conf } from "dotenv";
import cloudinary from "cloudinary";

conf();

const _config = {
   port: process.env.PORT,
   database: process.env.MONGO_CONNECTION,
   env: process.env.NODE_ENV,
   jwtSecret: process.env.JWT_SECRET,
   cloudinaryCloud: process.env.CLOUDINARY_CLOUD,
   cloudinaryApikey: process.env.CLOUDINARY_API_KEY,
   cloudinarySecret: process.env.CLOUDINARY_API_SECRET,
   key_id: process.env.KEY_ID,
   key_secret: process.env.KEY_SECRET,
};

export const config = Object.freeze(_config);
