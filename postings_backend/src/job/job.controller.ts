import { BadRequestException, Controller, Get, Headers, InternalServerErrorException, Post, Body, UnauthorizedException, Delete, Param, Patch, ForbiddenException, HttpCode } from '@nestjs/common';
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
        throw new ForbiddenException("Incorrect credentials or user not found")

      } else if (error.cause == "inserting error") {
        throw new InternalServerErrorException("Inserting error")

      }
      console.log(error)
      throw new InternalServerErrorException("Something went wrong", { cause: error.message })

    }
  }

  @Post("search/offers")
  @HttpCode(200)
  // @Get("offers")
  async getJobOffers(@Headers("Authorization") token: string, @Body() pageConfig?: { pageNumber: number, pageSize: number }) {
    try {
      if (pageConfig) {
        return await this.jobService.retrieveOffers(token, pageConfig.pageNumber, pageConfig.pageSize)
      }
      return await this.jobService.retrieveOffers(token)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new ForbiddenException("Incorrect credentials or user not found")
      }
      throw new InternalServerErrorException("Something went wrong", { cause: error })
    }
  }
  @Post("offers")
  @HttpCode(200)
  // @Get("offers")
  async getJobOffersForCompany(@Headers("Authorization") token: string, @Body() pageConfig?: { pageNumber: number, pageSize: number }) {
    try {
      if (pageConfig) {
        return await this.jobService.retrieveCompanyOffers(token, pageConfig.pageNumber, pageConfig.pageSize)
      }
      return await this.jobService.retrieveCompanyOffers(token)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new ForbiddenException("Incorrect credentials or user not found")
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
        throw new ForbiddenException("Invalid credentials or user not found")

      }
      throw new InternalServerErrorException("Soomething went wrong")
    }
  }

  @Patch("offer/:id")
  async updateJobOffer(@Headers("Authorization") token: string, @Body() jobPost: JobPostDto, @Param("id", { schema: z.coerce.string() }) id: string) {
    try {
      return await this.jobService.updateOffer(token, id, jobPost)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new ForbiddenException("Invalid credentials or user not found")
      } else if (error.cause == "offer not found") {
        throw new BadRequestException("Invalid job identification")
      }
      throw new InternalServerErrorException("Something went wrong")
    }

  }

  @Delete("offer/:id")
  async deleteJobOffer(@Headers("Authorization") token: string, @Param("id", { schema: z.coerce.string() }) id: string) {
    try {
      return await this.jobService.deleteOffer(token, id)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new ForbiddenException("Invalid credentials or user not found")
      } else if (error.cause == "job offer not found") {
        throw new BadRequestException("Invalid values or offer not found")
      } else if (error.cause == "unauthorized operation") {
        throw new UnauthorizedException(error.message ?? "You are not authorized to perform this operation")
      }
      throw new InternalServerErrorException(error.message ?? "Something went wrong")
    }
  }

  @Post("offer/signup")
  async signUpForOffer(@Headers("Authorization") token: string, @Body("id_post") jobId: string) {
    try {
      return await this.jobService.signUpForJobOffer(token, jobId)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new ForbiddenException("Invalid credentials or user not found")
      } else if (error.cause == "invalid job id") {
        throw new BadRequestException("Invalid job identification provided")
      } else if (error.cause == "attempt to sign up to a closed offer") {
        throw new BadRequestException("The offer does not accept new applicants")
      } else if (error.cause == "re-attempting to sing up to an offer") {
        throw new BadRequestException("You are already signed up for this offer")
      }
      throw new InternalServerErrorException("Something went wrong")
    }
  }

  @Post("offer/status")
  @HttpCode(200)
  async checkOfferStatus(@Headers("Authorization") token: string, @Body("id_post") jobId: string) {
    try {
      return await this.jobService.offerStatus(token, jobId)
    } catch (error: any) {
      throw new InternalServerErrorException("Something went wrong")

    }

  }

  @Post("offer/applicants")
  @HttpCode(200)
  async retrieveApplicantsForOffer(@Headers("Authorization") token: string, @Body("id_post") jobId: string) {
    try {
      return await this.jobService.getApplicantsForOffer(token, jobId)
    } catch (error: any) {
      if (error.cause == "user not found") {
        throw new ForbiddenException("Invalid credentials or user not found")
      } else if (error.cause == "unauthorized operation") {
        throw new UnauthorizedException("You are not authorized to perform this operation")
      }

      throw new InternalServerErrorException("Something went wrong", error.message)

    }

  }

}
