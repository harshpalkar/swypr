import {Request, Response, NextFunction} from 'express';
import HttpError = require('../utils/httpError');

function errorMiddleware(err: Error, _req: Request, res: Response, _next: NextFunction) {
    if ( err instanceof HttpError) {
        return res.status(err.statusCode).json({
            status: "error",
            message: err.message
        })
    }

    console.error(err)

    return res.status(500).json({
        status: "Error",
        message: "Internal Server Error"
    })
}

export = errorMiddleware;