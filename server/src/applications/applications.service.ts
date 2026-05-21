import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from './entities/application.entity';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { JobsService } from '../jobs/jobs.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application)
    private applicationsRepo: Repository<Application>,
    private jobsService: JobsService,
    private usersService: UsersService,
  ) {}

  async apply(dto: CreateApplicationDto, applicantId: string) {
    // Verify job exists (throws if not)
    await this.jobsService.findOne(dto.jobId);

    // Check for duplicate application
    const existing = await this.applicationsRepo.findOne({
      where: { applicantId, jobId: dto.jobId },
    });
    if (existing) {
      throw new ConflictException('You have already applied to this job');
    }

    // Get the user's resume path
    const user = await this.usersService.findById(applicantId);

    const application = this.applicationsRepo.create({
      ...dto,
      applicantId,
      resumePath: user?.resumePath,
    });

    return this.applicationsRepo.save(application);
  }

  // Seeker: get my applications
  async findMyApplications(applicantId: string, page = 1, limit = 10) {
    const [data, total] = await this.applicationsRepo.findAndCount({
      where: { applicantId },
      relations: ['job', 'job.employer'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  // Employer: get applications for a specific job
  async findJobApplications(
    jobId: string,
    employerId: string,
    page = 1,
    limit = 10,
  ) {
    const job = await this.jobsService.findOne(jobId);
    if (job.employerId !== employerId) {
      throw new ForbiddenException(
        'You can only view applications for your own jobs',
      );
    }

    const [data, total] = await this.applicationsRepo.findAndCount({
      where: { jobId },
      relations: ['applicant'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Remove passwords from applicant data
    const sanitized = data.map((app) => {
      if (app.applicant) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...rest } = app.applicant;
        return { ...app, applicant: rest };
      }
      return app;
    });

    return {
      data: sanitized,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  // Employer: update application status
  async updateStatus(
    applicationId: string,
    dto: UpdateApplicationStatusDto,
    employerId: string,
  ) {
    const application = await this.applicationsRepo.findOne({
      where: { id: applicationId },
      relations: ['job'],
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (application.job.employerId !== employerId) {
      throw new ForbiddenException(
        'You can only update applications for your own jobs',
      );
    }

    application.status = dto.status;
    return this.applicationsRepo.save(application);
  }
}
