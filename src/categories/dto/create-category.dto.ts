import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Письменные принадлежности' })
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @ApiProperty({ example: 'Ручки, карандаши, маркеры', required: false })
  @IsString()
  @IsOptional()
  readonly description?: string;

  @ApiProperty({ example: 'UUID_РОДИТЕЛЬСКОЙ_КАТЕГОРИИ', required: false })
  @IsUUID()
  @IsOptional()
  readonly parentId?: string;
}