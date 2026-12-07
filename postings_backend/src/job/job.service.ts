import { Injectable } from '@nestjs/common';
import { JobPostDto } from './dto/JobPost.js';
import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { User } from '../db/entities/user/user.js';
import { InjectRepository } from '@nestjs/typeorm';
import { JobPost } from '../db/entities/job_post/job_post.js';
import { Company } from '../db/entities/company/company.js';
import { ApplicationStatus } from '../db/entities/application-status/application-status.js';

@Injectable()
export class JobService {
  constructor(private readonly datasource: DataSource, private readonly jwtService: JwtService, @InjectRepository(User) private readonly userRepository: Repository<User>, @InjectRepository(JobPost) private readonly jobRepository: Repository<JobPost>) { }

  tokenHelper(token: string) {
    const formattedToken = token.split(" ")[1] // get the usefull part of the authorization header
    const userInfo: { sub: string } = this.jwtService.decode(formattedToken) // decode the information
    return userInfo
  }

  async createNewJobPost(token: string, jobPost: JobPostDto) {
    let userInfo = this.tokenHelper(token)
    const requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    let newPost = this.jobRepository.create({
      description: jobPost.description.trim(),
      title: jobPost.title,
      experience_required: Number(jobPost.experience_required),
      id_company: requestedUser.id_company,
      post_status: jobPost.post_status
    })
    try {
      this.jobRepository.save(newPost)
      return { message: "Post saved correctly." }

    } catch (error: any) {
      throw new Error("Something went wrong", { cause: "inserting error" })

    }
  }

  async retrieveJobOffer(token: string, id: string) {
    let userInfo = this.tokenHelper(token)
    const requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    try {
      return await this.jobRepository.findOneBy({ id: id })
    } catch (error) {
      throw new Error("Something went wrong")
    }
  }
  async updateOffer(token: string, id: string, jobPost: JobPostDto) {
    let userInfo = this.tokenHelper(token)
    const requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    try {
      let requestedOffer = await this.jobRepository.findOneBy({ id: id })
      if (!requestedOffer) {
        throw new Error("Not found offer", { cause: "offer not found" })
      }
      requestedOffer.description = jobPost.description
      requestedOffer.title = jobPost.title
      requestedOffer.experience_required = Number(jobPost.experience_required)
      if (jobPost.post_status) {
        requestedOffer.post_status = jobPost.post_status
      }
      this.jobRepository.save(requestedOffer)
    } catch (error) {
      throw new Error("Something went wrong")
    }
  }

  async retrieveOffers(token: string, pageNumber: number = 0, pageSize: number = 12) {
    let userInfo = this.tokenHelper(token) // translate the token to make it readable
    let requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    // search for pagination
    // let companyOffers = await this.jobRepository.find({ where: { id_company: requestedUser.id_company }, }) // old request
    // let companyOffers = await this.datasource.manager.createQueryBuilder("job_post").skip(pageNumber).take(pageSize).getMany()
    // let companyOffers = await this.jobRepository.createQueryBuilder().skip(pageNumber).take(pageSize).getMany()
    try {
      let d = await this.datasource.manager.transaction(async transactionManager => {
        let totalItems = await transactionManager.createQueryBuilder(JobPost, "jobPost").leftJoinAndSelect("jobPost.company", "company").where("jobPost.post_status = :status", { status: "Open" }).getCount()
        // retrieval query
        let offers = await transactionManager.createQueryBuilder(JobPost, "jobPost").leftJoinAndSelect("jobPost.company", "company").where("jobPost.post_status = :status", { status: "Open" }).orderBy("jobPost.created_date", "DESC").skip(pageNumber * pageSize).take(pageSize).getMany()
        return { offers: offers, totalPageCount: Math.round(totalItems / pageSize), totalItems: totalItems }
      })
      // console.log(d)
      return { offers: d.offers, page: pageNumber, totalPageCount: d.totalPageCount, totalItems: d.totalItems }
    } catch (error) {
      console.log(error)
      throw new Error("Transaction error", { cause: "transaction error" })
    }

    // return companyOffers

  }
  async retrieveCompanyOffers(token: string, pageNumber: number = 0, pageSize: number = 12) {
    let userInfo = this.tokenHelper(token) // translate the token to make it readable
    let requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    // search for pagination
    // let companyOffers = await this.jobRepository.find({ where: { id_company: requestedUser.id_company }, }) // old request
    // let companyOffers = await this.datasource.manager.createQueryBuilder("job_post").skip(pageNumber).take(pageSize).getMany()
    // let companyOffers = await this.jobRepository.createQueryBuilder().skip(pageNumber).take(pageSize).getMany()
    try {
      let d = await this.datasource.manager.transaction(async transactionManager => {
        // count query | I know I can just count the list provided by the database with javascript  
        let totalItems = await transactionManager.createQueryBuilder(JobPost, "jobPost").leftJoinAndSelect("jobPost.company", "company").where("jobPost.id_company = :id_company", { id_company: requestedUser.id_company }).skip(pageNumber * pageSize).take(pageSize).getCount()
        // retrieval query
        let offers = await transactionManager.createQueryBuilder(JobPost, "jobPost").leftJoinAndSelect("jobPost.company", "company").where("jobPost.id_company = :id_company", { id_company: requestedUser.id_company }).orderBy("jobPost.created_date", "DESC").skip(pageNumber * pageSize).take(pageSize).getMany()
        return { offers: offers, totalPageCount: Math.floor(totalItems / pageSize) }
      })
      // console.log(d)
      return { offers: d.offers, page: pageNumber, totalPageCount: d.totalPageCount }
    } catch (error) {
      console.log(error)
      throw new Error("Transaction error", { cause: "transaction error" })
    }

    // return companyOffers

  }
  async getApplicantsForOffer(token: string, jobId: string, pageNumber = 0, pageSize = 12) {
    let userInfo = this.tokenHelper(token) // translate the token to make it readable
    let requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    if (!requestedUser.id_company) {
      throw new Error("You are not authorized to perform this operation", { cause: "unauthorized operation" })
    }

    const requestedOffer = await this.jobRepository.findOneBy({ id: jobId, id_company: requestedUser.id_company })
    if (!requestedOffer) {
      console.error("Unauthorized operation")
      throw new Error("You are not authorized to perform this operation", { cause: "unauthorized operation" })
    }
    try {
      const results = this.datasource.getRepository(ApplicationStatus).find({ where: { id_post: requestedOffer.id }, skip: pageNumber * pageSize, take: pageSize })
      return results;
    } catch (error: any) {
      console.log(error)
      throw new Error("Error in selecting")

    }
  }

  async deleteOffer(token: string, jobId: string) {
    const userInfo = this.tokenHelper(token)
    let requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    const requestedOffer = await this.jobRepository.findOneBy({ id: jobId })
    if (!requestedUser) { throw new Error("User not found", { cause: "user not found" }) }
    if (!requestedOffer) {
      throw new Error("Job offer not found", { cause: "job offer not found" })
    }
    this.datasource.manager.transaction(async transactionManager => {
      // check if the user attempting to delete an offer is from the company that owns the offer
      const doesUserBelongToCompany = await transactionManager.getRepository(User).createQueryBuilder("user").innerJoinAndSelect("user.company", "company").where("user.id_company = :id_company", { id_company: requestedOffer.id_company }).getExists()
      if (!doesUserBelongToCompany) {
        throw new Error("You are not authorized to perform this operation", { cause: "unauthorized operation" })
      }
      try {
        await transactionManager.getRepository(JobPost).createQueryBuilder("jobPost").delete().from(JobPost).where("id = :id", { id: requestedOffer.id }).execute()
        return { message: "Offer deleted successfully" }
      } catch (error) {
        throw new Error("Something went wrong while deleting the entry", { cause: "Deleting issue" })
      }
    })

  }

  async signUpForJobOffer(token: string, jobId: string) {
    const userInfo = this.tokenHelper(token)
    const requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    try {
      await this.datasource.manager.transaction(async transactionManager => {
        const jobRepository = transactionManager.getRepository(JobPost)
        const applicationStatusRepository = transactionManager.getRepository(ApplicationStatus)
        // checks if the job exists
        if (!await jobRepository.existsBy({ id: jobId })) {
          console.error(`The job entry with id "${jobId}" does not exist`)
          throw new Error("Invalid job id", { cause: "invalid job id" })
        }
        const requestedOffer = await jobRepository.findOneBy({ id: jobId, post_status: "Open" })
        // check if the offer is open 
        if (!requestedOffer) {
          console.error(`The job entry with id "${jobId}" does not accept new applicants`)
          throw new Error("attempt to sign up to a closed offer", { cause: "attempt to sign up to a closed offer" })
        }
        if (await applicationStatusRepository.existsBy({ id_post: jobId, id_user: requestedUser.id })) {
          console.error("Error: attempt to sing up to an offer that has already been signed up for")
          throw new Error("attempt to sing up to an offer that has already been signed up for", { cause: "re-attempting to sing up to an offer" })
        }
        const newApplication = applicationStatusRepository.create({
          id_post: requestedOffer.id,
          id_user: requestedUser.id
        })
        await applicationStatusRepository.save(newApplication)
      })
      return { message: "Created application successfully", applied: true }

    } catch (error) {
      throw new Error("Transaction error", { cause: "transaction error" })

    }
  }

  async offerStatus(token: string, jobId: string) {
    // auth validation
    const userInfo = this.tokenHelper(token)
    const requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    // check if the offer exist
    const requestedOffer = await this.jobRepository.findOneBy({ id: jobId })
    if (!requestedOffer) {
      throw new Error("Invalid job id", { cause: "invalid job id" })
    }
    try {
      // find if the user has applied to the offer
      const results = await this.datasource.getRepository(ApplicationStatus).findOneBy({ id_post: requestedOffer.id, id_user: requestedUser.id })
      if (results) {
        return { applied: true }
      } else {
        return { applied: false }
      }
    } catch (error: any) {
      console.error(error)
      throw new Error("Internal server error")
    }
  }


}
