import argon2 from "argon2";
import jwt from "jsonwebtoken";
import * as userRepository from "../repositories/user.repository.js";
import AppError from "../utils/AppError.js";

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;

    if (!secret) throw new Error("JWT_SECRET is not configured");

    return secret;
}

const issuer = process.env.JWT_ISSUER || "todo-api";
const audience = process.env.JWT_AUDIENCE || "todo-api";

function publicUser(user) {
    return {
        id: user.id,
        email: user.email,
        role: user.role
    };
}

export async function registerUser({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await userRepository.findByEmail(normalizedEmail);

    if (existing) {
        throw new AppError("Email already registered", 409);
    }

    const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
    });

    const user = await userRepository.createUser({
        email: normalizedEmail,
        passwordHash,
    });

    return publicUser(user);
}

export async function loginUser({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await userRepository.findByEmail(normalizedEmail);

    // Use the same message for an unknown email and wrong password.
    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    const valid = await argon2.verify(user.passwordHash, password);

    if (!valid) {
        throw new AppError("Invalid email or password", 401);
    }

    const accessToken = jwt.sign(
        { sub: String(user.id) },
        getJwtSecret(),
        {
            algorithm: "HS256",
            expiresIn: "15m",
            issuer,
            audience,
        }
    );

    return {
        accessToken,
        user: publicUser(user)
    };
}