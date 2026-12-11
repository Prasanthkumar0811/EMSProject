// Error with an HTTP status code. Throw it from services; the error middleware
// turns it into a JSON response with that status.
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export default AppError;
