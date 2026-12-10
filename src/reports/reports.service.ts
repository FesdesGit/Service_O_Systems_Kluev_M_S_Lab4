import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { TDocumentDefinitions } from 'pdfmake/interfaces';

const pdfMake = require('pdfmake/build/pdfmake');
const pdfFonts = require('pdfmake/build/vfs_fonts');

if (pdfFonts.pdfMake && pdfFonts.pdfMake.vfs) {
  pdfMake.vfs = pdfFonts.pdfMake.vfs;
} else if (pdfFonts.vfs) {
  pdfMake.vfs = pdfFonts.vfs;
} else {
  pdfMake.vfs = pdfFonts;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async generateProductsPdf(): Promise<Buffer> {
    const products = await this.productRepository.find({
      relations: { category: true },
      order: { name: 'ASC' },
    });

    const tableBody = [
      ['Артикул (SKU)', 'Наименование', 'Категория', 'Цена', 'Остаток'],
      ...products.map((product) => [
        product.sku,
        product.name,
        product.category?.name ?? 'Без категории',
        Number(product.price).toFixed(2),
        product.quantity.toString(),
      ]),
    ];

    const docDefinition: TDocumentDefinitions = {
      content: [
        { text: 'Отчёт по остаткам товаров', style: 'header' },
        { text: `Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`, style: 'subheader' },
        { text: '\n' },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto', 'auto'],
            body: tableBody,
          },
          layout: 'lightHorizontalLines',
        },
      ],
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
        subheader: { fontSize: 12, italics: true, margin: [0, 0, 0, 20] },
      },
      defaultStyle: {
        font: 'Roboto',
        fontSize: 10,
      },
    };

    try {
      const pdfDocGenerator = pdfMake.createPdf(docDefinition);
      const buffer = await pdfDocGenerator.getBuffer();
      
      return Buffer.from(buffer);
    } catch (error) {
      console.error('Ошибка при генерации PDF:', error);
      throw new InternalServerErrorException('Не удалось сгенерировать PDF-отчет');
    }
  }
}