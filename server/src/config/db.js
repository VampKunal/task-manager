const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected");
    } catch (error) {
        console.error("Database Connection Failed. Full Error:");
        console.error(error); // Log the full error object for debugging
        if (error.cause) {
            console.error("Error Cause:", error.cause);
        }

        process.exit(1);
    }
};

module.exports = connectDB;