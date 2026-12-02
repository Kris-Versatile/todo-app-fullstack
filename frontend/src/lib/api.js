const API_BASE_URL = (
    "todo-app-fullstack-production-bf736c2c.up.railway.app" || "http://localhost:3002"
).replace(/\/$/, "");

if (!API_BASE_URL) {
    throw new Error(
        "VITE_API_BASE_URL is not configured."
    );
}

// export class ApiError extends Error {
//     constructor(message, status) {
//         super(message);
//         this.name = "ApiError";
//         this.status = status;
//     }
// }

export async function apiRequest(
    path,
    { method = "GET", token, body } = {}
) {
    const headers = {
        Accept: "application/json",
    };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let response;

    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new ApiError("Unable to connect to the backend", 0);
    }

    const text = await response.text();

    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        throw new ApiError(
            data?.message || `Request failed: ${response.status}`,
            response.status
        );
    }

    return data;
}