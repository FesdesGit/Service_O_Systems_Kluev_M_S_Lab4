import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsUUID, IsOptional, Min, IsNotEmpty } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'PEN-003', description: 'Артикул' })
  @IsString()
  @IsNotEmpty()
  readonly sku: string;

  @ApiProperty({ example: 'Ручка шариковая синяя', description: 'Название товара' })
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @ApiProperty({ example: 45.50, description: 'Цена' })
  @IsNumber()
  @Min(0)
  readonly price: number;

  @ApiProperty({ example: 100, description: 'Количество на складе' })
  @IsNumber()
  @Min(0)
  readonly quantity: number;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', description: 'ID категории' })
  @IsUUID()
  readonly categoryId: string;

  @ApiProperty({ example: 'Pilot', required: false })
  @IsString()
  @IsOptional()
  readonly manufacturer?: string;
}