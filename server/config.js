import "dotenv/config";

const required = ["MONGO_URI"];

const missing = required.filter(name=> !process.env[name]);

if (missing.length > 0) {
  console.error( `Missing environment variables: ${missing.join(", ")}` );
  process.exit(1);
}

const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI
};

export default config;