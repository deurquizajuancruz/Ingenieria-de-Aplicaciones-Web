import { IsMongoId, IsOptional } from 'class-validator';

export class GetUserJobsDto {
  @IsOptional()
  @IsMongoId()
  siteId?: string;
}
