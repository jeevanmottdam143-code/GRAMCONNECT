import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { seedSuperAdmin } from "./src/utils/seedSuperAdmin.js";

const PORT = process.env.PORT || 5000;

try {
  // Connect MongoDB
  await connectDB();

  // Create initial Super Admin if not available
  await seedSuperAdmin();

  // Start API server
  app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("GRAM CONNECT API running");
    console.log(`Port: ${PORT}`);
    console.log("MongoDB: Connected");
    console.log("--------------------------------");
  });

} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
