import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { TitleSection } from '..'
import { useEffect, useState } from 'react'
import type { JobPost } from '#/lib/types'
import { api } from '#/lib/axios'
import { useMutation } from '@tanstack/react-query'
import { JobPostForm } from '../new-listing'
import { verifySession } from '#/lib/sharedFunctions'

export const Route = createFileRoute('/home/listings/manage/$jobId')({
  component: RouteComponent,
  loader: async function ({ params }) {
    try {
      await verifySession()
    } catch (error) {
      throw redirect({ from: "/home/listings/manage/$jobId", to: "/auth/login" })
    }
    const employerStatus = await api.get<{ isEmployerSet: boolean, companyData: { name: string, description: string | null } }>("/user/account/get_employer_status")
    const jobPostData = await api.get<JobPost>(`/job/offer/${params.jobId}`)
    // sessionStorage.setItem("companyData", JSON.stringify(employerStatus.data.companyData))
    return { employerStatus: employerStatus.data, jobPost: jobPostData.data }
  },
  onError() {
    throw redirect({ from: "/home/listings/manage/$jobId", to: "/home/listings" })
  }
})

function RouteComponent() {
  const [toastMesage, setToastMessage] = useState<string | null>(null)
  const navigate = useNavigate({ from: "/home/listings/manage/$jobId" })
  const companySavedData: { name: string, description: string | null } = Route.useLoaderData().employerStatus.companyData
  const jobPostData = Route.useLoaderData().jobPost
  const [formData, setFormData] = useState<JobPost>(() => {
    let defaultForm = {
      description: jobPostData.description,
      experience_required: String(jobPostData.experience_required),
      title: jobPostData.title,
      post_status: jobPostData.post_status,
      company_name: companySavedData.name ?? ""
    } as JobPost
    return defaultForm
  })
  const [pageName, setPageName] = useState("Manage listing")
  const sendData = useMutation({
    mutationFn: async function (updatedListing: JobPost) {
      return api.patch<{ message: string }>(`/job/offer/${jobPostData.id}`, updatedListing)
    },
    onSettled(data, error: any) {
      if (error) {
        setToastMessage(error.message)

      } else {
        setToastMessage(data?.data.message!)
      }
    },
    onSuccess() {
      navigate({ to: "/home/listings" })
    }
  })
  const handleSubmit = function (e: any = undefined, data: JobPost) {
    if (e) {
      e.preventDefault()
    }
    sendData.mutate(data)
    // console.log(formData)
  }
  function Navbar() {
    return (
      <nav className='flex gap-2 justify-end self-end text-xs'>
        <Link className='hover:cursor-pointer' to='/home'>Control Panel</Link>
        <p>/</p>
        <Link className='hover:cursor-pointer' to='/home/listings'>listings</Link>
        <p>/</p>
        <span className='text-(--main-accent) font-medium'>{pageName}</span>
      </nav>
    )
  }

  return (
    <div className='flex flex-col justify-between items-center md:items-start min-h-screen bg-(--default-bg) font-[ibm-sans]'>
      <div className='flex flex-col grow md:shrink-0 lg:py-10 lg:px-20 py-10 px-5 justify-between md:justify-start gap-10 w-full'>
        <TitleSection sectionName={pageName} />
        <main className='grow-2 flex flex-col gap-2  md:px-10  items-center md:items-start justify-center md:justify-start'>
          <Navbar />
          { /*JobPostForm({ postData: formData, onChange: setFormData, onSubmit: handleSubmit, isNewPost: true, toastMessage: toastMesage!, submitStatus: sendData.status }) */}
          <JobPostForm toastMessage={toastMesage} submitStatus={sendData.status} isNewPost={false} onSubmit={handleSubmit} postData={formData} onChange={setFormData} />
        </main>
      </div>
      <footer className='text-xs px-30 py-5'>postings.net</footer>

    </div>
  )
}

