import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { HttpExceptionFilter } from './http-exception.filter.js';

describe('HttpExceptionFilter', () => {
  it('preserves a structured HTTP error and request id', () => {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const host = {
      switchToHttp: () => ({
        getRequest: () => ({ requestId: 'request-123' }),
        getResponse: () => ({ status }),
      }),
    } as never;

    new HttpExceptionFilter().catch(new BadRequestException({ code: 'INVALID_INPUT', message: 'Invalid input' }), host);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      code: 'INVALID_INPUT',
      details: undefined,
      message: 'Invalid input',
      requestId: 'request-123',
    });
  });

  it('does not expose an unexpected error message', () => {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const host = {
      switchToHttp: () => ({
        getRequest: () => ({ requestId: 'request-123' }),
        getResponse: () => ({ status }),
      }),
    } as never;

    new HttpExceptionFilter().catch(new Error('database detail'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      code: 'INTERNAL_SERVER_ERROR',
      details: undefined,
      message: 'Internal server error',
      requestId: 'request-123',
    });
  });
});
