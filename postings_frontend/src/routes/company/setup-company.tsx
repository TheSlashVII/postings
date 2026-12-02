import { api } from '#/lib/axios'
import { verifySession } from '#/lib/sharedFunctions'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import z from 'zod'

let companyInfo: { name: string, description: string } = { name: "", description: "" }
export const Route = createFileRoute('/company/setup-company')({
  component: RouteComponent,
  loader: async function () {
    let session = await verifySession() // checks if the token is valid
    // redirects you to the login page if something is wrong
    if (session.status >= 400 || !session.data.isSessionValid) {
      throw redirect({ from: "/company/setup-company", to: "/auth/login" })
    }
    let { data, status } = await api.get<{ isEmployerSet: boolean, companyData: { name: string, description: string } }>("/user/account/get_employer_status")
    if (status >= 400) {
      throw redirect({ from: "/company/setup-company", to: "/auth/login" })
    }
    if (data.companyData) {
      companyInfo.name = data.companyData.name
      companyInfo.description = data.companyData.description
    }

    // let employerStatusToString = data.isEmployerSet ? "1" : "0"
    return { companyData: data.companyData, employerStatus: data.isEmployerSet ?? false }
  },
  onError() {
    throw redirect({ from: "/company/setup-company", to: "/auth/login" })
  }
})

function RouteComponent() {
  // functions and utilities
  const [companyName, setCompanyName] = useState<string | null>(Route.useLoaderData().employerStatus ? Route.useLoaderData().companyData.name : null)
  const [companyDescription, setCompanyDescription] = useState<string | null>(Route.useLoaderData().employerStatus ? Route.useLoaderData().companyData.description : null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const navigate = useNavigate({ from: "/company/setup-company" })
  const sendData = useMutation({
    mutationFn: async function (body: { companyNewName: string, companyNewDescription: string }) {
      const { data } = await api.post("/user/account/set_employer", { company_name: body.companyNewName, description: body.companyNewDescription })
      return data;
    },
    onSuccess() {
      navigate({ to: "/home" })
    },
    onError(err: AxiosError) {
      if (err.code == "ERR_NETWORK" || err.code == "ETIMEDOUT") {
        setToastMessage("Unable to connect to server. Try again later")
        return
      } else if (err.status && (err.status > 400)) {
        if (err.response) {
          // @ts-ignore
          setToastMessage(err.response.data.message)
        } else {
          setToastMessage("Something went wrong. Try again later")
        }
      }
    }
  })

  const handleSubmit = function (e: any) {
    e.preventDefault()
    if (companyName && companyDescription) {
      sendData.mutate({ companyNewName: companyName, companyNewDescription: companyDescription })
    }
  }
  const setupCompanyFormSchema = z.object({
    companyName: z.string().nonempty("You must provide a name"),
    companyDescription: z.string()
  })
  const setupCompanyForm = useForm({
    defaultValues: {
      companyName: companyName ?? "",
      companyDescription: companyDescription ?? ""
    },
    validators: {
      onSubmit: setupCompanyFormSchema,
      onBlur: setupCompanyFormSchema
    },
    onSubmit: function ({ value }) {
      sendData.mutate({ companyNewName: value.companyName, companyNewDescription: value.companyDescription })
    }
  })


  // let isEmployerSetBool = Boolean(Number(sessionStorage.getItem("isEmployerSet")))
  let isEmployerSetBool = Route.useLoaderData().employerStatus

  return (
    <div className=' flex flex-col py-2 justify-between items-center md:items-start min-h-screen bg-(--default-bg) font-[ibm-sans]'>
      <main className='w-full grow items-center flex justify-center'>

        <form onSubmit={e => { e.preventDefault(); setupCompanyForm.handleSubmit() }} className='flex flex-col gap-3 px-5 py-5 w-100 h-fit bg-white rounded-lg border-b-2 border-b-(--main-accent)'>
          <h4 className='font-medium'>{isEmployerSetBool ? "Change your company" : "Set up your company"}</h4>
          <setupCompanyForm.Field name='companyName' children={(field) => (
            <div className='flex flex-col gap-2'>
              <label htmlFor={field.name} className='text-xs md:text-sm'>Company name</label>
              <input value={companyInfo.name ?? ""} required onChange={e => field.handleChange(e.target.value)} onBlur={field.handleBlur} type='text' id={field.name} placeholder='Mans business' className='text-xs py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
            </div>
          )} />

          <setupCompanyForm.Field name='companyDescription' children={(field) => (
            <div className='flex flex-col gap-2'>
              <label htmlFor={field.name} className='text-xs md:text-sm'>{isEmployerSetBool ? "Change the company description" : "Description"}</label>
              <input value={companyInfo.description ?? ""} required onChange={e => field.handleChange(e.target.value)} onBlur={field.handleBlur} type='text' id={field.name} placeholder='Mans business' className='text-xs py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' />
            </div>
          )} />

          <div className='flex justify-end gap-2 mt-5 text-xs '>
            <Link to='/home' className='border-(--secondary-colour) border-2 rounded py-1 px-6 font-bold text-(--secondary-colour)'>Back</Link>
            <button type='submit' disabled={sendData.isPending} className={sendData.isPending ? 'bg-(--secondary-colour)/80 text-white/90 py-1 px-6 rounded-sm font-bold' : 'hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors bg-(--secondary-colour) text-white py-1 px-6 rounded-sm font-bold'}>Save</button>
          </div>
          {toastMessage && <span className='text-red-800 text-xs'>{toastMessage}</span>}

        </form>
      </main>
      <footer>
        <p>postings.net</p>
      </footer>

    </div>
  )
}
