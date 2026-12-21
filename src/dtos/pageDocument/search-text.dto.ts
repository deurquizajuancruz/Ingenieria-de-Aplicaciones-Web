import { IsString, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class SearchTextDto {
    @IsNotEmpty()
    @IsString()
    @Transform(({value}) => typeof value === 'string' ?  value.trim() : value)
    text: string;
}