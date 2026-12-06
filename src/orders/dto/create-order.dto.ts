import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID, IsArray, ValidateNested, IsInt, Min, IsOptional, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

class OrderItemDto {
  @ApiProperty({ example: 'UUID_ТОВАРА' })
  @IsUUID()
  readonly productId: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  readonly quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'UUID_ПОЛЬЗОВАТЕЛЯ', description: 'ID покупателя (временно, пока нет авторизации)' })
  @IsUUID()
  readonly customerId: string;

  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  readonly items: OrderItemDto[];

  @ApiProperty({ example: 'г. Москва, ул. Ленина, д. 1' })
  @IsString()
  @IsNotEmpty()
  readonly deliveryAddress: string;

  @ApiProperty({ example: 'courier', enum: ['courier', 'pickup', 'post'] })
  @IsEnum(['courier', 'pickup', 'post'])
  readonly deliveryMethod: string;

  @ApiProperty({ example: 'online', enum: ['card', 'cash', 'online'], required: false })
  @IsEnum(['card', 'cash', 'online'])
  @IsOptional()
  readonly paymentMethod?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  readonly comment?: string;
}