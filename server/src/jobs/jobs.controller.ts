import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { FilterJobsDto } from './dto/filter-jobs.dto';
import { Roles, CurrentUser } from '../common/decorators';
import { RolesGuard } from '../common/guards';
import { Role } from '../common/enums';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('jobs')
export class JobsController {
  constructor(private jobsService: JobsService) {}

  // Public: browse all jobs with filters
  @Get()
  findAll(@Query() filters: FilterJobsDto) {
    return this.jobsService.findAll(filters);
  }

  // Employer: get my posted jobs (must be before :id route)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.EMPLOYER)
  @Get('employer/my-jobs')
  findMyJobs(
    @CurrentUser('id') employerId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.jobsService.findByEmployer(
      employerId,
      pagination.page,
      pagination.limit,
    );
  }

  // Public: get single job
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.jobsService.findOne(id);
  }

  // Employer only: create job
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.EMPLOYER)
  @Post()
  create(@Body() dto: CreateJobDto, @CurrentUser('id') employerId: string) {
    return this.jobsService.create(dto, employerId);
  }

  // Employer only: update job
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.EMPLOYER)
  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateJobDto,
    @CurrentUser('id') employerId: string,
  ) {
    return this.jobsService.update(id, dto, employerId);
  }

  // Employer only: delete job
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.EMPLOYER)
  @Delete(':id')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') employerId: string,
  ) {
    return this.jobsService.remove(id, employerId);
  }
}
