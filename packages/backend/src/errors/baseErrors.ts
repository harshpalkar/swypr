abstract class BaseError extends Error {
  public readonly name: string;
  public readonly isOperational: boolean = true;
  protected constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export = BaseError;
