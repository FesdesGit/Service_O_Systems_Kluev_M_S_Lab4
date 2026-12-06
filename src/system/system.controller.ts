import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('System')
@Controller()
export class SystemController {
  @Get('health')
  @ApiOperation({ summary: 'Проверка работоспособности сервиса' })
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('version')
  @ApiOperation({ summary: 'Версия API' })
  getVersion() {
    return {
      apiVersion: '1.0.0',
      buildDate: new Date().toISOString().split('T')[0],
    };
  }
}