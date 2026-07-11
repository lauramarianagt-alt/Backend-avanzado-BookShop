import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

interface AuthenticationPayload {
  userId: number;
  email: string;
}

export function authenticationMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Response | void {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader) {
    return res.status(401).json({
      message: "Authentication token is required",
    });
  }

  const [type, token] = authorizationHeader.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Invalid authentication token",
    });
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({
      message: "JWT_SECRET is not configured",
    });
  }

  try {
    const payload = jwt.verify(
      token,
      jwtSecret,
    ) as AuthenticationPayload;

    if (
      typeof payload.userId !== "number" ||
      typeof payload.email !== "string"
    ) {
      return res.status(401).json({
        message: "Invalid authentication token",
      });
    }

    req.user = {
      id: payload.userId,
      email: payload.email,
    };

    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired authentication token",
    });
  }
}