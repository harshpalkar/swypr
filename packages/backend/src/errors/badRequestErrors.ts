import BaseError = require("./baseErrors");

class BadRequestError extends BaseError {
  constructor(message = "Bad request") {
    super(message);
  }
}

export = BadRequestError;
