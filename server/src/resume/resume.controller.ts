import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Get,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuid } from 'uuid';
import { ResumeService } from './resume.service';
import { UsersService } from '../users/users.service';
import { CurrentUser } from '../common/decorators';
import { Roles } from '../common/decorators';
import { RolesGuard } from '../common/guards';
import { Role } from '../common/enums';

@Controller('resume')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ResumeController {
  constructor(
    private resumeService: ResumeService,
    private usersService: UsersService,
  ) {}

  @Post('upload')
  @Roles(Role.SEEKER)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/resumes',
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `${uuid()}${ext}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        const allowed = [
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];
        if (!allowed.includes(file.mimetype)) {
          cb(
            new BadRequestException('Only PDF and DOCX files are allowed'),
            false,
          );
          return;
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  async uploadResume(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('id') userId: string,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const parsed = await this.resumeService.parseResume(file.path);

    await this.usersService.update(userId, {
      resumePath: file.path,
      parsedResume: parsed,
    });

    return {
      message: 'Resume uploaded and parsed successfully',
      filePath: file.path,
      parsed,
    };
  }

  @Get('parsed')
  @Roles(Role.SEEKER)
  async getParsedResume(@CurrentUser('id') userId: string) {
    const user = await this.usersService.findById(userId);
    return {
      resumePath: user?.resumePath ?? null,
      parsedResume: user?.parsedResume ?? null,
    };
  }
}
