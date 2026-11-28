import { Test, type TestingModule } from '@nestjs/testing';
import { Controller, Get, NotFoundException } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { configureApp } from '../src/main.js';

@Controller('boom')
class BoomController {
  @Get()
  boom(): never {
    throw new NotFoundException({ code: 'THING_NOT_FOUND', message: 'Thing not found' });
  }
}

describe('Salnor Kit Lite (e2e)', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [BoomController],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>({ bodyParser: false });
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /v1 returns API information in the response envelope', () => {
    return request(app.getHttpServer())
      .get('/v1')
      .expect(200)
      .expect((response) => expect(response.body.data).toBe('Salnor Kit Lite API'));
  });

  it('GET /v1/health is live', () => {
    return request(app.getHttpServer())
      .get('/v1/health')
      .expect(200)
      .expect((response) => expect(response.body.data).toEqual({ status: 'ok' }));
  });

  it('GET /v1/health/ready reports ok', async () => {
    const response = await request(app.getHttpServer()).get('/v1/health/ready').expect(200);
    expect(response.body.data.status).toBe('ok');
  });

  it('generates a request id when none is supplied', async () => {
    const response = await request(app.getHttpServer()).get('/v1');
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('keeps a safe incoming request id and rejects an unsafe one', async () => {
    const safe = await request(app.getHttpServer()).get('/v1').set('x-request-id', 'trace_abc12345');
    expect(safe.headers['x-request-id']).toBe('trace_abc12345');
    const unsafe = await request(app.getHttpServer()).get('/v1').set('x-request-id', 'bad id!');
    expect(unsafe.headers['x-request-id']).not.toBe('bad id!');
  });

  it('returns one error shape with the request id', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/boom')
      .set('x-request-id', 'trace_err12345')
      .expect(404);
    expect(response.body).toMatchObject({
      code: 'THING_NOT_FOUND',
      message: 'Thing not found',
      requestId: 'trace_err12345',
    });
  });
});
