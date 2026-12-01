import jwt from "jsonwebtoken";

import AppError from "../utils/AppError.js";

import * as userRepository from "../repositories/user.repository.js";

const issuer = process.env.JWT_ISSUER || "todo-api";
const audience = process.env.JWT_AUDIENCE || "todo-api";

export async function authenticate(req, res, next) {
    const authHeader = req.get("Authorization");

    const match = /^Bearer\s+(.+)$/i.exec(authHeader || "");

    if (!match) {
        return next(new AppError("Authentication required", 401));
    }

    let payload;

    try {
        payload = jwt.verify(match[1], process.env.JWT_SECRET, {
            algorithms: ["HS256"],
            issuer,
            audience,
        });
    } catch (error) {
        return next(new AppError("Invalid or expired access token", 401));
    }

    if (
        typeof payload !== "object" ||
        typeof payload.sub !== "string" ||
        !/^\d+$/.test(payload.sub)
    ) {
        return next(new AppError("Invalid access token", 401));
    }

    try {
        const user = await userRepository.findById(Number(payload.sub));

        if (!user) {
            return next(new AppError("Invalid or expired access token", 401));
        }

        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
        };

        return next();
    } catch (error) {
        return next(error);
    }
}