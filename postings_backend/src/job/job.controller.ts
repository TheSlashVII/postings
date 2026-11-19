import { Controller, Headers, InternalServerErrorException, Post } from '@nestjs/common';
import { JobService } from './job.service.js';
import type { JobPostDto } from './dto/JobPost.js';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) { }

  @Post("new")
  async createNewJobPost(@Headers("Authorization") token: string, newJobPost: JobPostDto) {
    try {
      await this.jobService.createNewJobPost(token, newJobPost)

    } catch (error) {
      throw new InternalServerErrorException("Something went wrong")

    }


  }

}
