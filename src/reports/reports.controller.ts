import { Controller, Get, Header, StreamableFile } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Reports (Отчёты)')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('products')
  @ApiOperation({ summary: 'Скачать PDF-отчёт по товарам' })
  @ApiResponse({ status: 200, description: 'Файл PDF' })
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="products-report.pdf"')
  async getProductsReport(): Promise<StreamableFile> {
    const pdfBuffer = await this.reportsService.generateProductsPdf();
    
    return new StreamableFile(pdfBuffer);
  }
}