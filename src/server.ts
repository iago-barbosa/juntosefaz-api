import "dotenv/config";
import http from "http";
import app from "./app.js";
import { env } from "./config/env";

const PORT = parseInt(`${env.PORT || 3003}`);

http
  .createServer(app)
  .listen(PORT, () => console.log(`Server running on port ${PORT}`));
