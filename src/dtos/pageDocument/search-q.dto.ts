import { IsString, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class SearchQDto {
    @IsNotEmpty()
    @IsString()
    @Transform(({value}) => typeof value === 'string' ?  value.trim() : value)
    q: string;
}