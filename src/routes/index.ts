import express from "express";
import { pool } from "./../config/database";
import { productsRouter } from "./productsRoutes";
import { ordersRouter } from "./ordersRoutes";
import { shippingRouter } from "./shippingRoutes";

const router = express.Router();

router.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(503).json({ status: "error", db: "down" });
  }
});

router.use("/products", productsRouter);
router.use("/orders", ordersRouter);
router.use("/shipping", shippingRouter);

export { router };
