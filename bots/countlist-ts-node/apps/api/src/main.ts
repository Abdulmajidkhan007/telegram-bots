import 'reflect-metadata';

(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString();
};

import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configuration } from './config/configuration';
import { isAllowedOrigin } from './config/cors';

async function bootstrap() {
  const config = configuration();
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    // Tunnel shu mashinada ishlaydi: usiz hamma so'rov 127.0.0.1 dan kelgandek ko'rinadi va
    // rate limit barcha foydalanuvchiga bitta bo'lib qoladi. Faqat loopback proksiga ishonamiz.
    new FastifyAdapter({ logger: config.nodeEnv === 'development', trustProxy: 'loopback' }),
  );

  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) =>
      callback(null, isAllowedOrigin(origin)),
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  if (config.nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Expense Tracker API')
      .setDescription('Telegram Expense Tracker — REST API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
    logger.log(`Swagger: http://localhost:${config.port}/api/docs`);
  }

  app.enableShutdownHooks();
  await app.listen(config.port, config.host);
  logger.log(`API running on http://localhost:${config.port}/api`);
}

bootstrap();
