import { Module } from '@nestjs/common';
import { JobService } from './job.service.js';
import { JobController } from './job.controller.js';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../db/entities/user/user.js';
import { JobPost } from '../db/entities/job_post/job_post.js';
@Module({
  imports: [TypeOrmModule.forFeature([User, JobPost])],
  providers: [JobService, JwtService],
  controllers: [JobController]
})
export class JobModule { }
