import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";
import type { Relation } from "typeorm";
import { ApplicationStatus } from "../application-status/application-status.js";
import { Sector } from "../sector/sector.js";
import { Company } from "../company/company.js";
@Entity("job_post")
export class JobPost {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Column()
  title: string

  @Column()
  experience_required: number

  @Column({
    length: "1000",
  })
  description: string

  @Column({
    default: "Open"
  })
  post_status: string

  @CreateDateColumn()
  created_date: Date

  @Column()
  id_company: string

  @ManyToOne(() => Company, (company) => company.jobPost)
  @JoinColumn({ name: "id_company" })
  company: Relation<Company>

  @OneToMany(() => ApplicationStatus, (applicationStatus) => applicationStatus.jobPost)
  applicationStatus: Relation<ApplicationStatus>

  @ManyToMany(() => Sector)
  @JoinTable({
    name: "job_sector",
    joinColumn: {
      name: "id_sector"
    },
    inverseJoinColumn: {
      name: "id_job"
    }
  })
  sector: Relation<Sector>


}
