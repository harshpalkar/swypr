import BaseError = require("./baseErrors");

class notFoundError extends BaseError {
  constructor(message = "Resource not found") {
    super(message);
  }
}

export = notFoundError;
