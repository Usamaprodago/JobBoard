import {
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsNumber,
  IsArray,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { JobType } from '../../common/enums';

export class CreateJobDto {
  @IsNotEmpty()
  title: string;

  @IsNotEmpty()
  description: string;

  @IsNotEmpty()
  company: string;

  @IsNotEmpty()
  location: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  salaryMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  salaryMax?: number;

  @IsEnum(JobType)
  jobType: JobType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];
}
