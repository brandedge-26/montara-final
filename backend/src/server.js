// Side-effect import — must run before anything else, because ES module
// imports are evaluated in order and both db.js and app.js read
// process.env at import time (e.g. app.js's cors() call reads
// CORS_ORIGIN as soon as it's imported, not when a request comes in).
import "dotenv/config";
import connectDB from "./config/db.js";
import app from "./app.js";

const port = process.env.PORT || 8000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed, server not started:", error);
    process.exit(1);
  });
