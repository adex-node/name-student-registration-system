
import dns from "node:dns";
import mongoose from "mongoose";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const studentDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);

    console.log("MongoDB connected successfully");
    console.log("Database name:", mongoose.connection.name);
    console.log("Connection state:", mongoose.connection.readyState);
    console.log("Collections:", await mongoose.connection.db.listCollections().toArray());

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

export default studentDB;
