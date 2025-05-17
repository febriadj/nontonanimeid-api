import type HttpStatusCode from "@/interfaces/http-status-code";

/**
 * Creates a new HttpError
 * @class
 */
export default class HttpError extends Error {
    public status: HttpStatusCode = 500;

    /**
     * Constructor Options
     * @param {HttpStatusCode} status - HTTP Status Code
     * @param {string} message - Error Message
     */
    constructor(status: HttpStatusCode, message: string) {
        super(message);

        this.status = status;
    }
}
