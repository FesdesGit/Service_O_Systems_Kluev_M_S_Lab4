import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  // Внедряем DAO для сущности Product
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  // Создание
  async create(createProductDto: CreateProductDto): Promise<Product> {
    const newProduct = this.productRepository.create(createProductDto);
    return this.productRepository.save(newProduct);
  }

  // Получение множества
  async findAll(): Promise<Readonly<Product[]>> {
    // Возвращаем неизменяемый массив
    const products = await this.productRepository.find({ relations: { category: true } });
    return Object.freeze(products); 
  }

  // Получение одного по ID
  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: { category: true },
    });
    if (!product) {
      throw new NotFoundException(`Товар с ID ${id} не найден`);
    }
    return product;
  }

  // Обновление
  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    // Сначала проверяем существование (чистая функция findOne не мутирует данные)
    const product = await this.findOne(id); 
    
    // Сливаем данные и сохраняем
    this.productRepository.merge(product, updateProductDto);
    return this.productRepository.save(product);
  }

  // Удаление
  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    await this.productRepository.softRemove(product);
  }
}