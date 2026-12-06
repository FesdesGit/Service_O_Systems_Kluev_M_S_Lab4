import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { parentId, ...rest } = createCategoryDto;
    const category = this.categoryRepository.create(rest);
    
    if (parentId) {
      const parent = await this.categoryRepository.findOneBy({ id: parentId });
      if (!parent) throw new NotFoundException('Родительская категория не найдена');
      category.parent = parent;
    }
    
    return this.categoryRepository.save(category);
  }

  async findAll(): Promise<Readonly<Category[]>> {
    const categories = await this.categoryRepository.find({ relations: {parent: true} });
    return Object.freeze(categories);
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: {parent: true, children: true},
    });
    if (!category) throw new NotFoundException(`Категория с ID ${id} не найдена`);
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    const { parentId, ...rest } = updateCategoryDto;
    
    if (parentId !== undefined) {
      if (parentId === null) {
        category.parent = null;
      } else {
        const parent = await this.categoryRepository.findOneBy({ id: parentId });
        if (!parent) throw new NotFoundException('Родительская категория не найдена');
        category.parent = parent;
      }
    }
    
    this.categoryRepository.merge(category, rest);
    return this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);
  }
}