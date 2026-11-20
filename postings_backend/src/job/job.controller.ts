import { BadRequestException, Controller, Get, Headers, InternalServerErrorException, Post } from '@nestjs/common';
import { JobService } from './job.service.js';
import type { JobPostDto } from './dto/JobPost.js';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) { }

  @Post("new")
  async createNewJobPost(@Headers("Authorization") token: string, newJobPost: JobPostDto) {
    try {
      await this.jobService.createNewJobPost(token, newJobPost)

    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new BadRequestException("Incorrect credentials or user not found")

      }
      throw new InternalServerErrorException("Something went wrong")

    }
  }
  @Get("offers")
  async getAllJobOffers(@Headers("Authorization") token: string) {
    try {
      return await this.jobService.retrieveCompanyOffers(token)
    } catch (error: any) {
      throw new InternalServerErrorException("Something went wrong", { cause: error })
    }
  }

}
