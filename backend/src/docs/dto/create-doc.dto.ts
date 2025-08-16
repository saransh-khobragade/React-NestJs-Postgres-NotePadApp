import { IsNotEmpty, IsString, MaxLength, IsOptional } from 'class-validator';

export class CreateDocDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsString()
  @IsOptional()
  content?: string;
}

