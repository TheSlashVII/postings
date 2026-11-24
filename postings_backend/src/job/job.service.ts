import { Injectable } from '@nestjs/common';
import { JobPostDto } from './dto/JobPost.js';
import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { User } from '../db/entities/user/user.js';
import { InjectRepository } from '@nestjs/typeorm';
import { JobPost } from '../db/entities/job_post/job_post.js';
import { Company } from '../db/entities/company/company.js';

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
      id_company: requestedUser.id_company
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
      this.jobRepository.save(requestedOffer)
    } catch (error) {
      throw new Error("Something went wrong")
    }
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
        let totalItems = await transactionManager.createQueryBuilder(JobPost, "jobPost").leftJoinAndSelect("jobPost.company", "company").where("jobPost.id_company = :id_company", { id_company: requestedUser.id_company }).orderBy("jobPost.created_date", "DESC").skip(pageNumber * pageSize).take(pageSize).getCount()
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
}
