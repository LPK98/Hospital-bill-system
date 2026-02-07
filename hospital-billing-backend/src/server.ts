import app from "./app.js";
import { env } from "./config/env.js";

const PORT = env.PORT;

app.listen(PORT, () => {
  console.log(`\n🏥 MediBill API Server running on http://localhost:${PORT}`);
  console.log(`📋 Environment: ${env.NODE_ENV}`);
  console.log(`🗄️  Database: ${env.DB_NAME}@${env.DB_HOST}:${env.DB_PORT}\n`);
});
