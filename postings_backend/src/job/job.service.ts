import { Injectable } from '@nestjs/common';
import { JobPostDto } from './dto/JobPost.js';
import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { User } from '../db/entities/user/user.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class JobService {
  constructor(private readonly datasource: DataSource, private readonly jwtService: JwtService, @InjectRepository(User) private readonly userRepository: Repository<User>) { }


  async createNewJobPost(token: string, jobPost: JobPostDto) {
    const formattedToken = token.split(" ")[1] // get the usefull part of the authorization header
    const userInfo: { sub: string } = this.jwtService.decode(formattedToken) // decode the information

    const requestedUser = await this.userRepository.findOneBy({ id: userInfo.sub })
    if (!requestedUser) {
      throw new Error("User not found", { cause: "user not found" })

    }


  }
}
