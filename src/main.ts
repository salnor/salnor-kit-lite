import { NestFactory } from '@nestjs/core';
import { VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { json, urlencoded } from 'express';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { ResponseInterceptor } from './common/interceptors/response.interceptor.js';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export function configureApp(app: NestExpressApplication): void {
  const config = app.get(ConfigService);
  app.useLogger(app.get(Logger));
  app.enableShutdownHooks();
  const trustProxy = config.getOrThrow<string>('TRUST_PROXY');
  app.set(
    'trust proxy',
    trustProxy === 'false'
      ? false
      : /^\d+$/.test(trustProxy)
        ? Number(trustProxy)
        : trustProxy.split(',').map((entry) => entry.trim()),
  );
  app.enableVersioning({ defaultVersion: config.getOrThrow<string>('API_PREFIX').slice(1), type: VersioningType.URI });
  app.enableCors({
    credentials: true,
    origin: config
      .getOrThrow<string>('CORS_ORIGINS')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  });
  app.use(helmet());
  app.use(json({ limit: config.getOrThrow<string>('HTTP_BODY_LIMIT') }));
  app.use(urlencoded({ extended: true, limit: config.getOrThrow<string>('HTTP_BODY_LIMIT') }));
  app.useGlobalFilters(new HttpExceptionFilter(app.get(Logger)));
  app.useGlobalInterceptors(new ResponseInterceptor());
  if (config.getOrThrow<boolean>('DOCS_ENABLED')) {
    const documentConfig = new DocumentBuilder()
      .setTitle('Salnor Kit Lite API')
      .setDescription('Built with Salnor Kit Lite by Salnor Tech')
      .setVersion('1.0.0')
      .build();
    SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, documentConfig), {
      jsonDocumentUrl: 'docs-json',
    });
  }
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
  configureApp(app);
  await app.listen(app.get(ConfigService).getOrThrow<number>('PORT'));
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url).replace(/\.js$/, '') === resolve(process.argv[1]).replace(/\.js$/, '')
)
  await bootstrap();
