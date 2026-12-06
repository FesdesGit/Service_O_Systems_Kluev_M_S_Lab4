import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Глобальная валидация входящих данных для DTO
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Swagger для реализуемых эндпоинтов
  const config = new DocumentBuilder()
    .setTitle('API Магазина канцтоваров')
    .setDescription('REST API для управления каталогом и заказами')
    .setVersion('1.0')
    .addBearerAuth() // На будущее для JWT
    .build();
  const document = SwaggerModule.createDocument(app, config);

  // http://localhost:3000/api
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
