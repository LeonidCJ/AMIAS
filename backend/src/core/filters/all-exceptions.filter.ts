import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();
      const body =
        typeof raw === 'object' && raw !== null
          ? { ...(raw as Record<string, unknown>), statusCode: status }
          : { statusCode: status, message: String(raw) };
      res.status(status).json({
        ...body,
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
      });
      return;
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const mapped = this.mapPrismaError(exception);
      this.logger.warn(`Prisma ${exception.code} on ${req.method} ${req.originalUrl}`);
      res.status(mapped.status).json({
        statusCode: mapped.status,
        error: mapped.error,
        message: mapped.message,
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
      });
      return;
    }

    const internalMsg = exception instanceof Error ? exception.message : 'Unknown internal error';
    this.logger.error(`Unhandled error on ${req.method} ${req.originalUrl}: ${internalMsg}`);

    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Ocurrió un error interno al procesar la solicitud.',
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    });
  }

  private mapPrismaError(err: Prisma.PrismaClientKnownRequestError): {
    status: number;
    error: string;
    message: string;
  } {
    switch (err.code) {
      case 'P2002':
        return {
          status: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'Ya existe un registro con el mismo identificador único.',
        };
      case 'P2003':
        return {
          status: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'No se puede completar la operación porque el registro está vinculado a otros datos.',
        };
      case 'P2025':
        return {
          status: HttpStatus.NOT_FOUND,
          error: 'Not Found',
          message: 'El recurso solicitado no fue encontrado.',
        };
      default:
        return {
          status: HttpStatus.BAD_REQUEST,
          error: 'Database Validation Error',
          message: 'Los datos enviados no cumplen con las restricciones de integridad.',
        };
    }
  }
}
