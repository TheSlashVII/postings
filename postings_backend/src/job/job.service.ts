import { Injectable } from '@nestjs/common';
import { JobPostDto } from './dto/JobPost.js';
import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { User } from '../db/entities/user/user.js';
import { InjectRepository } from '@nestjs/typeorm';
import { JobPost } from '../db/entities/job_post/job_post.js';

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
      experience_required: jobPost.experience_required,
      description: jobPost.description.trim(),
      title: jobPost.title
    })
    try {
      this.jobRepository.save(newPost)

    } catch (error: any) {
      throw new Error("Something went wrong")

    }
  }

  async retrieveCompanyOffers(token: string) {
    let userInfo = this.tokenHelper(token)
    let requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })
    }
    // search for pagination
    let companyOffers = await this.jobRepository.find({ where: { id_company: requestedUser.id_company }, })
    return companyOffers

  }
}
