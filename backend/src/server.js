const app = require("./app");
const migrate = require("./database/migrate");

const port = Number(process.env.PORT || 4000);

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  await migrate();
  app.listen(port, "0.0.0.0", () => console.log(`TaskFlow backend listening on port ${port}`));
}

start().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});

