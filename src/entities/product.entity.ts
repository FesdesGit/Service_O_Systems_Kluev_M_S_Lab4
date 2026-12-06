import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, DeleteDateColumn, JoinColumn } from 'typeorm';
import { Category } from './category.entity';

@Entity()
export class Product { // Таблица товаров
  @PrimaryGeneratedColumn('uuid')
  id: string;             // Ключ

  @Column({ unique: true, length: 32 })
  sku: string;            // Артикуль товара

  @Column({ length: 200 })
  name: string;           // Название товара

  @Column({ type: 'text', nullable: true })
  description?: string;   // Описание товара

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;          // Цена товара

  @Column({ type: 'int' })
  quantity: number;       // Количество товара

  @Column() 
  categoryId: string;     // Идентификатор категории

  @ManyToOne(() => Category, { nullable: false })
  @JoinColumn({ name: 'categoryId' })
  category: Category;     // Категория товара

  @Column({ nullable: true })
  manufacturer?: string;  // Производитель товара

  @Column({ nullable: true })
  unit?: string;          // Используемые единицы: "шт", "упаковка" и т.д.

  @Column({ nullable: true })
  imageUrl?: string;      // URL изображения товаров

  @Column({ default: 'available' })
  status: string;         // Текущий статус товара: "available", "out_of_stock", "discontinued"

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;        // Дата создания записи о товаре

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;        // Дата обновлении записи о товаре

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;       // Мягкое удаление записи, она остается в БД, но исключается из обычных запросов
}