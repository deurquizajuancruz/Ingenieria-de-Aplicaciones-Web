import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
} from 'class-validator';

export class CreateSiteDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsUrl()
  url: string;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  depth: number;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  frequencyHours: number;

  @IsNotEmpty()
  @IsString()
  extractor: string;

  @IsOptional()
  @IsString()
  resolver?: string;
}
