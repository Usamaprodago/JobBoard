import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { CurrentUser, Roles } from '../common/decorators';
import { RolesGuard } from '../common/guards';
import { Role } from '../common/enums';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('applications')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ApplicationsController {
  constructor(private applicationsService: ApplicationsService) {}

  // Seeker: apply to a job
  @Post()
  @Roles(Role.SEEKER)
  apply(
    @Body() dto: CreateApplicationDto,
    @CurrentUser('id') applicantId: string,
  ) {
    return this.applicationsService.apply(dto, applicantId);
  }

  // Seeker: get my applications
  @Get('my')
  @Roles(Role.SEEKER)
  findMyApplications(
    @CurrentUser('id') applicantId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.applicationsService.findMyApplications(
      applicantId,
      pagination.page,
      pagination.limit,
    );
  }

  // Employer: get applications for a job
  @Get('job/:jobId')
  @Roles(Role.EMPLOYER)
  findJobApplications(
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @CurrentUser('id') employerId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.applicationsService.findJobApplications(
      jobId,
      employerId,
      pagination.page,
      pagination.limit,
    );
  }

  // Employer: update application status
  @Patch(':id/status')
  @Roles(Role.EMPLOYER)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateApplicationStatusDto,
    @CurrentUser('id') employerId: string,
  ) {
    return this.applicationsService.updateStatus(id, dto, employerId);
  }
}
