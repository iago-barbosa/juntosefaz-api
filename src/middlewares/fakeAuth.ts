import type { Request, Response, NextFunction } from "express";

// Simular o usuário logado até o login ser implementado
export function fakeAuth(req: Request, _res: Response, next: NextFunction) {
  req.userId = 1;
  next();
}
