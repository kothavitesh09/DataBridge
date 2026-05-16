import dotenv from "dotenv";
dotenv.config({ override: true });

const getEnv = (name) => process.env[name]?.trim();

export const config = {
  MONGODB_URI: getEnv("MONGODB_URI") || "",
  PORT: getEnv("PORT") || 5000,
  GOOGLE_CLIENT_SECRET: getEnv("GOOGLE_CLIENT_SECRET"),
  GOOGLE_CLIENT_ID: getEnv("GOOGLE_CLIENT_ID"),
  JWT_SECRET: getEnv("JWT_SECRET"),
  GEMINI_API_KEY: getEnv("GEMINI_API_KEY"),
};
