import { IsOptional, IsEnum, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { JobType } from '../../common/enums';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class FilterJobsDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEnum(JobType)
  jobType?: JobType;

  @IsOptional()
  @Type(() => Number)
  salaryMin?: number;

  @IsOptional()
  @Type(() => Number)
  salaryMax?: number;

  @IsOptional()
  @IsString()
  skills?: string; // comma-separated
}
