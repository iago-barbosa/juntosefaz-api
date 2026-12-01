import { Router } from "express";
import * as shippingController from "../controller/shippingController";

export const shippingRouter = Router();
shippingRouter.get("/", shippingController.getshippingFee);
