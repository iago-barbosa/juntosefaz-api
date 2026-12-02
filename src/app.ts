import cors from "cors";
import express from "express";
import { router } from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: env.FRONT_URL }));
app.use(rateLimit({ windowMs: 60_000, limit: 100 }));
app.use(express.json());
app.use("/api", router);
app.use(errorHandler);

export default app;
