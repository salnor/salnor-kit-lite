import { Test, type TestingModule } from '@nestjs/testing';
import { Controller, Get, NotFoundException, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { HttpExceptionFilter } from './../src/common/filters/http-exception.filter.js';

@Controller('boom')
class BoomController {
  @Get()
  boom(): never {
    throw new NotFoundException({ code: 'THING_NOT_FOUND', message: 'Thing not found' });
  }
}

describe('Salnor Kit Lite (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [BoomController],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET / returns the greeting', () => {
    return request(app.getHttpServer()).get('/').expect(200).expect('Hello World!');
  });

  it('GET /health is live', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' });
  });

  it('GET /health/ready reports ok', async () => {
    const response = await request(app.getHttpServer()).get('/health/ready').expect(200);
    expect(response.body.status).toBe('ok');
  });

  it('generates a request id when none is supplied', async () => {
    const response = await request(app.getHttpServer()).get('/');
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('keeps a safe incoming request id and rejects an unsafe one', async () => {
    const safe = await request(app.getHttpServer()).get('/').set('x-request-id', 'trace_abc12345');
    expect(safe.headers['x-request-id']).toBe('trace_abc12345');
    const unsafe = await request(app.getHttpServer()).get('/').set('x-request-id', 'bad id!');
    expect(unsafe.headers['x-request-id']).not.toBe('bad id!');
  });

  it('returns one error shape with the request id', async () => {
    const response = await request(app.getHttpServer()).get('/boom').set('x-request-id', 'trace_err12345').expect(404);
    expect(response.body).toMatchObject({
      code: 'THING_NOT_FOUND',
      message: 'Thing not found',
      requestId: 'trace_err12345',
    });
  });
});
