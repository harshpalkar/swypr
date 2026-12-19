import BaseError = require("./baseErrors");

class ServiceUnavailableError extends BaseError {
  constructor(message = "Service unavailable") {
    super(message);
  }
}

export = ServiceUnavailableError;
