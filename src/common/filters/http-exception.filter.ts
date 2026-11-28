import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { Catch, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

interface ErrorBody {
  code?: string;
  details?: unknown;
  message?: string | string[];
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const isHttpException = exception instanceof HttpException;
    const status = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse = isHttpException ? exception.getResponse() : undefined;
    const body = typeof exceptionResponse === 'object' && exceptionResponse !== null
      ? exceptionResponse as ErrorBody
      : {};
    const message = Array.isArray(body.message)
      ? body.message.join(', ')
      : body.message ?? (isHttpException ? exception.message : 'Internal server error');

    response.status(status).json({
      code: body.code ?? HttpStatus[status] ?? 'INTERNAL_SERVER_ERROR',
      details: body.details,
      message,
      requestId: request.requestId,
    });
  }
}
