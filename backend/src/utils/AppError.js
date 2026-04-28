
class AppError extends Error {
  /**
   * @param {string} message  - Human-readable error description (sent to client)
   * @param {number} statusCode - HTTP status code (default 400)
   */
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode  = statusCode;
    this.isOperational = true;    // signals: safe to expose this message
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { AppError };
