export type JobPostDto = {
  title: string
  experience_required: number | string
  description: string
  sector?: string[]
  id_company?: string
  post_status?: string

}
