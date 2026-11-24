import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { TitleSection } from '.'
import { useEffect, useState } from 'react'
import type { JobPost } from '#/lib/types'
import { api } from '#/lib/axios'
import { useMutation } from '@tanstack/react-query'

export const Route = createFileRoute('/home/listings/new-listing')({
  component: RouteComponent,
  loader: async function () {
    const employerStatus = await api.get<{ isEmployerSet: boolean, companyData: { name: string, description: string | null } }>("/user/account/get_employer_status")
    // sessionStorage.setItem("companyData", JSON.stringify(employerStatus.data.companyData))
    return employerStatus.data
  },
  onError() {
    throw redirect({ from: "/home/listings/new-listing", to: "/auth/candidates/login" })
  }
})

export function JobPostForm({ postData = null, onChange, onSubmit, isNewPost, submitStatus, toastMessage }: { postData: JobPost | null, onChange: Function | null, onSubmit: Function, isNewPost: boolean, submitStatus: string, toastMessage: string | null }) {

  return (
    <form onSubmit={e => onSubmit(e)} className='flex flex-col  justify-between rounded-lg min-w-full grow bg-white p-5'>
      {/* main form */}
      <div className='flex flex-col md:flex-row gap-10 justify-between rounded-lg min-w-full grow'>
        {/* Titles, experience etc */}
        <div className='flex flex-col gap-3 w-full'>
          <div className='flex flex-col gap-2'>
            <label htmlFor='post_title' className='text-sm'>Title</label>
            {onChange ?
              <input value={postData?.title} onChange={e => onChange({ ...postData, title: e.target.value })} id="post_title" className='border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' placeholder='Something interesting' />
              :
              <input value={postData?.title} id="post_title" className='border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' placeholder='Something interesting' />
            }
          </div>
          <div className='flex flex-col gap-2'>
            <label htmlFor='experience' className='text-sm'>Years of experience required</label>
            {onChange ?
              <input value={postData?.experience_required} onChange={e => onChange({ ...postData, experience_required: String(e.target.value) })} id="experience" type='number' className='border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' placeholder='5 years' />
              :
              <input value={postData?.experience_required} id="experience" type='number' className='border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' placeholder='5 years' />
            }
          </div>
        </div>
        {/* Description */}
        <div className='flex gap-2 flex-col w-full pb-4'>
          <label className='text-sm'>Description </label>
          {onChange ?
            <textarea value={postData?.description} onChange={e => onChange({ ...postData, description: e.target.value, })} placeholder='Describe the full details of the post' className='resize-none grow border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' />
            :
            <textarea value={postData?.description} placeholder='Describe the full details of the post' className='resize-none grow border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' />
          }
        </div>

      </div>
      {/* Bottom buttons */}
      <div className='flex justify-between gap-3 shrink '>
        {/* <button className='hidden'>Preview</button>  */}

        <p className='text-sm'>{toastMessage}</p>
        <button type='submit' className={submitStatus == "pending" ? 'self-end bg-(--secondary-colour)/80 text-white/90 py-2 px-8 rounded-sm font-bold text-sm' : 'hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors self-end bg-(--secondary-colour) text-white py-2 px-8 rounded-sm font-bold text-sm'}>{!isNewPost ? "Save" : "Post"}</button>
      </div>
    </form>
  )

}
function RouteComponent() {
  const [toastMesage, setToastMessage] = useState<string | null>(null)
  const navigate = useNavigate({ from: "/home/listings/new-listing" })
  let companySavedData: { name: string, description: string | null } = Route.useLoaderData().companyData
  const [formData, setFormData] = useState<JobPost>(() => {
    let defaultForm = {
      description: "",
      experience_required: "0",
      title: "",
      company_name: companySavedData.name ?? ""
    }
    return defaultForm
  })
  const [pageName, setPageName] = useState("Create listing")
  const sendData = useMutation({
    mutationFn: async function (newListing: JobPost) {
      return api.post<{ message: string }>("/job/new", newListing)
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
  const handleSubmit = function (e: any) {
    e.preventDefault()
    sendData.mutate(formData)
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
  // const [renderForm, setRenderForm] = useState(JobPostForm({ postData: formData, onChange: setFormData, onSubmit: handleSubmit, isNewPost: true, toastMessage: toastMesage!, submitStatus: sendData.status }))
  /*
  useEffect(() => {
    console.log("rerendered")
    // <JobPostForm toastMessage={toastMesage} submitStatus={sendData.status} isNewPost={true} onSubmit={handleSubmit} postData={formData} onChange={setFormData} />
    // setRenderForm(<JobPostForm toastMessage={toastMesage} submitStatus={sendData.status} isNewPost={true} onSubmit={handleSubmit} postData={formData} onChange={setFormData} />)
    setRenderForm(JobPostForm({ postData: formData, onChange: setFormData, onSubmit: handleSubmit, isNewPost: true, toastMessage: toastMesage!, submitStatus: sendData.status }))

  }, [sendData.status])
  */

  return (
    <div className='flex flex-col justify-between items-center md:items-start min-h-screen bg-(--default-bg) font-[ibm-sans]'>
      <div className='flex flex-col grow md:shrink-0 lg:py-10 lg:px-20 py-10 px-5 justify-between md:justify-start gap-10 w-full'>
        <TitleSection sectionName={pageName} />
        <main className='grow-2 flex flex-col gap-2  md:px-10  items-center md:items-start justify-center md:justify-start'>
          <Navbar />
          { /*JobPostForm({ postData: formData, onChange: setFormData, onSubmit: handleSubmit, isNewPost: true, toastMessage: toastMesage!, submitStatus: sendData.status }) */}
          <JobPostForm toastMessage={toastMesage} submitStatus={sendData.status} isNewPost={true} onSubmit={handleSubmit} postData={formData} onChange={setFormData} />
        </main>
      </div>
      <footer className='text-xs px-30 py-5'>postings.net</footer>

    </div>
  )
}

