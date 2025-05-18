import type HttpStatusCode from "@/interfaces/http-status-code";

/**
 * Helper for handling HTTP errors.
 * @extends Error
 * @description This class extends the built-in Error class to provide a way to handle HTTP errors with a status code and message.
 * @example
 * const error = new HttpError(401, "Unauthorized");
 */
export default class HttpError extends Error {
    public status: HttpStatusCode = 500;

    /**
     * Constructor for HttpError.
     * @param {HttpStatusCode} status - The HTTP status code.
     * @param {string} message - The error message.
     */
    constructor(status: HttpStatusCode, message: string) {
        super(message);

        this.status = status;
    }
}
