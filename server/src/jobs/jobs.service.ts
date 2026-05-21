import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Job } from './entities/job.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { FilterJobsDto } from './dto/filter-jobs.dto';

@Injectable()
export class JobsService {
  constructor(
    @InjectRepository(Job)
    private jobsRepo: Repository<Job>,
  ) {}

  async create(dto: CreateJobDto, employerId: string): Promise<Job> {
    const job = this.jobsRepo.create({ ...dto, employerId });
    return this.jobsRepo.save(job);
  }

  async findAll(filters: FilterJobsDto) {
    const {
      page = 1,
      limit = 10,
      search,
      location,
      jobType,
      salaryMin,
      salaryMax,
      skills,
    } = filters;

    const qb: SelectQueryBuilder<Job> = this.jobsRepo
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.employer', 'employer')
      .where('job.isActive = :isActive', { isActive: true });

    if (search) {
      qb.andWhere(
        '(LOWER(job.title) LIKE LOWER(:search) OR LOWER(job.description) LIKE LOWER(:search) OR LOWER(job.company) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    if (location) {
      qb.andWhere('LOWER(job.location) LIKE LOWER(:location)', {
        location: `%${location}%`,
      });
    }

    if (jobType) {
      qb.andWhere('job.jobType = :jobType', { jobType });
    }

    if (salaryMin) {
      qb.andWhere('job.salaryMax >= :salaryMin', { salaryMin });
    }

    if (salaryMax) {
      qb.andWhere('job.salaryMin <= :salaryMax', { salaryMax });
    }

    if (skills) {
      const skillList = skills.split(',').map((s) => s.trim().toLowerCase());
      qb.andWhere('job.skills && :skills', { skills: skillList });
    }

    qb.orderBy('job.createdAt', 'DESC');

    const total = await qb.getCount();
    const data = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Job> {
    const job = await this.jobsRepo.findOne({
      where: { id },
      relations: ['employer'],
    });
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  async findByEmployer(employerId: string, page = 1, limit = 10) {
    const [data, total] = await this.jobsRepo.findAndCount({
      where: { employerId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['applications'],
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(
    id: string,
    dto: UpdateJobDto,
    employerId: string,
  ): Promise<Job> {
    const job = await this.findOne(id);
    if (job.employerId !== employerId) {
      throw new ForbiddenException('You can only update your own jobs');
    }
    Object.assign(job, dto);
    return this.jobsRepo.save(job);
  }

  async remove(id: string, employerId: string): Promise<void> {
    const job = await this.findOne(id);
    if (job.employerId !== employerId) {
      throw new ForbiddenException('You can only delete your own jobs');
    }
    await this.jobsRepo.remove(job);
  }
}
