export type JobPostDto = {
  title: string
  experience_required: number | string
  description: string
  sector?: string[]
  id_company?: string
  post_status?: string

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
export type JobExperience = {
  position: string,
  company_name: string,
  start_date: string | Date,
  end_date?: string | Date,
  description?: string
}
