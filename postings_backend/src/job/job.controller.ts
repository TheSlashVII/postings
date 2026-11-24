import { BadRequestException, Controller, Get, Headers, InternalServerErrorException, Post, Body, UnauthorizedException, Delete, Param, Patch } from '@nestjs/common';
import { JobService } from './job.service.js';
import type { JobPostDto } from './dto/JobPost.js';
import z from 'zod';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) { }

  @Post("new")
  async createNewJobPost(@Headers("Authorization") token: string, @Body() newJobPost: JobPostDto) {
    try {
      console.log(newJobPost)
      await this.jobService.createNewJobPost(token, newJobPost)

    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new UnauthorizedException("Incorrect credentials or user not found")

      } else if (error.cause == "inserting error") {
        throw new InternalServerErrorException("Inserting error")

      }
      console.log(error)
      throw new InternalServerErrorException("Something went wrong", { cause: error.message })

    }
  }
  @Get("offers")
  async getJobOffers(@Headers("Authorization") token: string, @Body() pageConfig?: { pageNumber: number, pageSize: number }) {
    try {
      if (pageConfig != null) {
        return await this.jobService.retrieveCompanyOffers(token, pageConfig.pageNumber)
      }
      return await this.jobService.retrieveCompanyOffers(token)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new UnauthorizedException("Incorrect credentials or user not found")
      }
      throw new InternalServerErrorException("Something went wrong", { cause: error })
    }
  }
  @Get("offer/:id")
  async retrieveJobOffer(@Headers("Authorization") token: string, @Param("id", { schema: z.coerce.string() }) id: string) {
    try {
      return await this.jobService.retrieveJobOffer(token, id)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new UnauthorizedException("Invalid credentials or user not found")

      }
      throw new InternalServerErrorException("Soomething went wrong")
    }
  }

  @Patch("offer/:id")
  async updateJobOffer(@Headers("Authorization") token: string, @Body() jobPost: JobPostDto, @Param("id", { schema: z.coerce.string() }) id: string) {
    try {
      return await this.jobService.updateOffer(token, id, jobPost)
    } catch (error: any) {

      throw new InternalServerErrorException("Soomething went wrong")
    }

  }

  @Delete("offer/:id")
  async deleteJobOffer(@Headers("Authorization") token: string, @Param("id", { schema: z.coerce.string() }) id: string) {
    return id;

  }

}
