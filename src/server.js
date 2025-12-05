import "dotenv/config";
import { app } from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 4000;

connectDB().then(() => {
  console.log("✅ Connected to MongoDB Atlas");
  app.listen(PORT, () => console.log(`✅ API running at http://localhost:${PORT}`));
});
