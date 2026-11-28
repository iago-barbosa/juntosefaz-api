import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "./../errors/AppError";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Dados inválidos",
      issues: err.issues,
    });
  }

  console.error(err);

  return res.status(500).json({ error: "Erro interno do servidor" });
};
