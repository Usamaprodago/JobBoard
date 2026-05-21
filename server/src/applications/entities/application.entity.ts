import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  Unique,
} from 'typeorm';
import { ApplicationStatus } from '../../common/enums';
import { User } from '../../users/entities/user.entity';
import { Job } from '../../jobs/entities/job.entity';

@Entity('applications')
@Unique(['applicantId', 'jobId'])
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  coverLetter: string;

  @Column({ nullable: true })
  resumePath: string;

  @Column({
    type: 'enum',
    enum: ApplicationStatus,
    default: ApplicationStatus.PENDING,
  })
  status: ApplicationStatus;

  @ManyToOne(() => User, (user) => user.applications, { onDelete: 'CASCADE' })
  applicant: User;

  @Column()
  applicantId: string;

  @ManyToOne(() => Job, (job) => job.applications, { onDelete: 'CASCADE' })
  job: Job;

  @Column()
  jobId: string;

  @CreateDateColumn()
  createdAt: Date;
}
