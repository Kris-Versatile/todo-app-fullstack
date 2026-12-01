export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const candidate = err.statusCode ?? err.status;

    const statusCode = Number.isInteger(candidate) &&
        candidate >= 400 && candidate <= 599
        ? candidate
        : 500;

    const isProduction = process.env.NODE_ENV === "production";

    if (statusCode >= 500) console.error(err);

    const response = {
        success: false,
        message: statusCode >= 500 && isProduction
            ? "Internal server error"
            : err.message || "Something went wrong",
    };

    if (err.errors?.length) response.errors = err.errors;

    if (!isProduction && err.stack) response.stack = err.stack;

    return res.status(statusCode).json(response);
}