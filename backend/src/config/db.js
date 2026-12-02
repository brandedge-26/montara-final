import dns from "node:dns";
import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

// A mongodb+srv:// URI (Atlas) needs a working DNS SRV/TXT lookup before
// mongoose can even find the cluster's real hosts. Some networks/DNS
// resolvers don't proxy SRV queries correctly even though normal lookups
// work fine — pointing Node's resolver at public DNS directly sidesteps
// that without changing the connection string itself.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function connectDB() {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_NAME}`,
    );
    console.log(
      `MongoDB connected | DB host: ${connectionInstance.connection.host}`,
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}

export default connectDB;
