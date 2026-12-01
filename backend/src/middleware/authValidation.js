import AppError from "../utils/AppError.js";

export function validateRegister(req, res, next) {
    const { email, password } = req.body || {};
    const errors = [];

    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        errors.push({
            field: "email",
            message: "A valid email is required"
        });
    }

    if (typeof password !== "string" || password.length < 12) {
        errors.push({
            field: "password",
            message: "Password must be at least 12 characters"
        });
    } else if (password.length > 1024) {
        errors.push({
            field: "password",
            message: "Password is too long"
        });
    }

    if (errors.length) {
        return next(new AppError("Validation failed", 400, errors));
    }

    next();
}

export function validateLogin(req, res, next) {
    const { email, password } = req.body || {};
    const errors = [];

    if (typeof email !== "string" || !email.trim()) {
        errors.push({
            field: "email",
            message: "Email is required"
        });
    }

    if (typeof password !== "string" || !password) {
        errors.push({
            field: "password",
            message: "Password is required"
        });
    }

    if (errors.length) {
        return next(new AppError("Validation failed", 400, errors));
    }

    next();
}