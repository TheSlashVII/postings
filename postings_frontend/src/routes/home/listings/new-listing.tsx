import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { TitleSection } from '.'
import { useEffect, useState } from 'react'
import type { JobPost } from '#/lib/types'
import { api } from '#/lib/axios'
import { useMutation } from '@tanstack/react-query'
import { useForm } from '@tanstack/react-form'
import z from 'zod'
import { Axios, AxiosError } from 'axios'

export const Route = createFileRoute('/home/listings/new-listing')({
  component: RouteComponent,
  loader: async function () {
    const employerStatus = await api.get<{ isEmployerSet: boolean, companyData: { name: string, description: string | null } }>("/user/account/get_employer_status")
    // sessionStorage.setItem("companyData", JSON.stringify(employerStatus.data.companyData))
    return employerStatus.data
  },
  onError() {
    throw redirect({ from: "/home/listings/new-listing", to: "/auth/login" })
  }
})

// export const jbf = useForm({})
export function JobPostForm({ postData = null, onChange, onSubmit, isNewPost, submitStatus, toastMessage }: { postData: JobPost | null, onChange: Function, onSubmit: Function, isNewPost: boolean, submitStatus: string, toastMessage: string | null }) {
  const jobFormSchema = z.object({
    title: z.string().nonempty("Title is required"),
    description: z.string().nonempty("A description is required"),
    post_status: z.string(),
    experience_required: z.string().regex(/^[0-9]{1,2}$/, "Invalid values")
  })
  const jobForm = useForm({
    defaultValues: {
      title: postData ? postData.title : "",
      description: postData ? postData.description : "",
      experience_required: String(postData ? postData.experience_required : 0),
      post_status: postData && postData.post_status ? postData.post_status : "Open"
    },
    onSubmit: function ({ value }) {
      // onChange(value) // the value change function passed as parameter
      onSubmit(undefined, value) // the submit function passed as a parameter. fn parameters -> fn(event, data)
    },
    validators: {
      onSubmit: jobFormSchema,
      onBlur: jobFormSchema
    }



  })

  return (
    <form onSubmit={e => { e.preventDefault(); jobForm.handleSubmit() }} className='flex flex-col  justify-between rounded-lg min-w-full grow bg-white p-5 border-b-3 border-b-(--main-accent)'>
      {/* main form */}
      <div className='flex flex-col  md:flex-row gap-10 justify-between rounded-lg min-w-full grow'>
        {/* Titles, experience etc */}
        <div className='flex flex-col gap-3 w-full'>
          <jobForm.Field name='title' children={(field) => (
            <div className='flex flex-col gap-2'>
              <label htmlFor={field.name} className='text-sm'>Title</label>
              <input value={field.state.value} onChange={e => field.handleChange(e.target.value)} onBlur={field.handleBlur} id={field.name} className='border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' placeholder='Something interesting' />
              {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='inline text-red-800'>{field.state.meta.errors[0]?.message}</span>}
            </div>
          )} />
          <jobForm.Field name="experience_required" children={(field) => (
            <div className='flex flex-col gap-2'>
              <label htmlFor={field.name} className='text-sm'>Years of experience required</label>
              <input value={field.state.value} onChange={e => field.handleChange(String(e.target.value))} id={field.name} onBlur={field.handleBlur} type='number' className='border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' placeholder='5 years' />
              {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='inline text-red-800'>{field.state.meta.errors[0]?.message}</span>}
            </div>
          )} />
          <jobForm.Field name='post_status' children={(field) => (
            <div className='flex flex-col gap-2'>
              <label htmlFor={field.name}>Post status</label>
              <select value={field.state.value} onChange={e => field.handleChange(e.target.value)} className='border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' id={field.name} onBlur={field.handleBlur}>
                {field.state.value == "Open" ?
                  <>
                    <option value="Open" className='rounded'>Open</option>
                    <option value="Closed" className='rounded'>Closed</option>
                  </>
                  :
                  <>
                    <option value="Closed" className='rounded'>Closed</option>
                    <option value="Open" className='rounded'>Open</option>
                  </>
                }
              </select>
            </div>
          )} />
        </div>
        {/* Description */}
        <jobForm.Field name='description' children={(field) => (
          <div className='flex gap-2 flex-col w-full pb-4'>
            <label htmlFor={field.name} className='text-sm'>Description </label>
            <textarea id={field.name} value={field.state.value} onBlur={field.handleBlur} onChange={e => field.handleChange(e.target.value)} placeholder='Describe the full details of the post' className='resize-none grow border-(--main-accent) border px-2 py-1 rounded outline-0 text-sm w-full bg-(--input-accent)' />
            {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='inline text-red-800'>{field.state.meta.errors[0]?.message}</span>}
          </div>
        )} />

      </div>
      {/* Bottom buttons */}
      <div className='flex justify-between gap-3 shrink '>
        {/* <button className='hidden'>Preview</button>  */}

        <p className='text-sm'>{toastMessage}</p>
        <div className='flex gap-2 flex-col md:flex-row'>
          <Link to='/home/listings' className='border border-(--secondary-colour) hover:bg-gray-200 hover:cursor-pointer transition-colors self-end  text-(--secondary-colour) py-2 px-8 rounded-sm font-bold text-sm' >Back</Link>
          <button type='submit' disabled={submitStatus == "pending"} className={submitStatus == "pending" ? 'self-end bg-(--secondary-colour)/80 text-white/90 py-2 px-8 rounded-sm font-bold text-sm' : 'hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors self-end bg-(--secondary-colour) text-white py-2 px-8 rounded-sm font-bold text-sm'}>{!isNewPost ? "Save" : "Post"}</button>
        </div>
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
      post_status: "Open",
      title: "",
      company_name: companySavedData.name ?? ""
    } as JobPost
    return defaultForm
  })
  const [pageName, setPageName] = useState("Create listing")
  const sendData = useMutation({
    mutationFn: async function (newListing: JobPost) {
      return api.post<{ message: string }>("/job/new", newListing)
    },
    onError(error?: AxiosError) {
      // @ts-ignore
      if (error && error.response?.data.message) {
        setToastMessage(error.message)
      } else {
        setToastMessage("Something went wrong")
      }
    },
    onSuccess() {
      setToastMessage("Post saved successfully")
      // navigate({ to: "/home/listings" })
    }
  })
  useEffect(() => {
    if (sendData.status == "pending") {
      setToastMessage(null)
    }

  }, [sendData.status])
  const handleSubmit = function (e: any = undefined, data: JobPost) {
    if (e) {
      e.preventDefault()
    }
    console.log(data)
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

