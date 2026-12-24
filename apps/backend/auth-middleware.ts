import jwt, { type JwtPayload } from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";

export type AuthenticatedRequest = Request & {
    userId?: string;
};

const JWT_EXPIRY = "7d";



export const getJwtSecret = () => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret || Buffer.byteLength(jwtSecret.trim(), "utf8") < 32) {
        throw new Error("JWT_SECRET must be a strong random secret of at least 32 bytes");
    }
    return jwtSecret;
};


export const createToken = (userId: string, username: string) => {
    return jwt.sign(
        { userId, username },
        getJwtSecret(),
        { expiresIn: JWT_EXPIRY, algorithm: "HS256" }
    );
};


export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Unauthorized: missing bearer token"
        });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({
            message: "Unauthorized: invalid bearer token"
        });
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] }) as JwtPayload & { userId?: string };
        if (typeof decoded.userId !== "string" || !decoded.userId) {
            return res.status(401).json({
                message: "Unauthorized: invalid token payload"
            });
        }

        req.userId = decoded.userId;
        return next();
    } catch {
        return res.status(401).json({
            message: "Unauthorized: token verification failed"
        });
    }
};
