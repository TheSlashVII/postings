// file used to define the types that we will use in the project

// job experience

export type JobExperience = {
  position: string,
  company_name: string,
  start_date: string | Date,
  end_date?: string | Date,
  description?: string
}

export type OnboardingPersonalDetails = {
  name: string,
  surname: string,
  date_of_birth: string | Date,
  city_of_residence: string,
  country: string,
  phone: string
}

export type JobPost = {
  title: string,
  company_name: string,
  experience_required: number | string,
  description: string,
  sector?: string | string[],
  // new properties
  id?: string
  post_status?: string,
  created_date?: Date | string
  company?: Company // added for when receiving data with joins from the database 
}

export type ApplicantProfile = {
  name: string,
  surname: string,
  date_of_birth: string | Date,
  city_of_residence: string,
  country: string,
  email: string,
  phone: string,
  experience: JobExperience[] | null
}


export enum JobStatus {
  APPLIED = "applied",
  REJECTED = "rejected",
  IN_PROCESS = "in_process"
}
export type ApplicationStatus = {
  id_user: string,
  id_post: string,
  status: JobStatus,
  applied_date: Date | string
}

export type Company = {
  id?: string,
  url_formatted_name: string,
  name: string,
  description: string,
}
