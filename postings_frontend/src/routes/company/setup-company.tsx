import { api } from '#/lib/axios'
import { verifySession } from '#/lib/sharedFunctions'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

let companyInfo: { name: string, description: string } = { name: "", description: "" }
export const Route = createFileRoute('/company/setup-company')({
  component: RouteComponent,
  loader: async function () {
    let session = await verifySession() // checks if the token is valid
    // redirects you to the login page if something is wrong
    if (session.status >= 400 || !session.data.isSessionValid) {
      throw redirect({ from: "/company/setup-company", to: "/auth/candidates/login" })
    }
    let { data, status } = await api.get<{ isEmployerSet: boolean, companyData: { name: string, description: string } }>("/user/account/get_employer_status")
    if (status >= 400) {
      throw redirect({ from: "/company/setup-company", to: "/auth/candidates/login" })
    }
    if (data.companyData) {
      companyInfo.name = data.companyData.name
      companyInfo.description = data.companyData.description
    }

    let employerStatusToString = data.isEmployerSet ? "1" : "0"
    sessionStorage.setItem("isEmployerSet", employerStatusToString)
  },
  onError() {
    throw redirect({ from: "/company/setup-company", to: "/auth/candidates/login" })
  }
})

function RouteComponent() {
  // functions and utilities
  const [companyName, setCompanyName] = useState<string | null>(null)
  const [companyDescription, setCompanyDescription] = useState<string | null>(null)
  const navigate = useNavigate({ from: "/company/setup-company" })
  const sendData = useMutation({
    mutationFn: async function (body: { companyNewName: string, companyNewDescription: string }) {
      const { data } = await api.post("/user/account/set_employer", { company_name: body.companyNewName, description: body.companyNewDescription })
      return data;
    },
    onSuccess() {
      navigate({ to: "/home" })
    }
    ,
    onError(err) {
      console.log(err)
    }
  })

  const handleSubmit = function (e: any) {
    e.preventDefault()
    if (companyName && companyDescription) {
      sendData.mutate({ companyNewName: companyName, companyNewDescription: companyDescription })
    }

  }
  // guard for validatiing the values if they are being modified


  let isEmployerSetBool = Boolean(Number(sessionStorage.getItem("isEmployerSet")))
  return (
    <div className=' flex flex-col py-2 justify-between items-center md:items-start min-h-screen bg-(--default-bg) font-[ibm-sans]'>
      <main className='w-full grow items-center flex justify-center'>

        <form onSubmit={e => handleSubmit(e)} className='flex flex-col gap-3 px-5 py-5 w-100 h-fit bg-white rounded-lg border-b-2 border-b-(--main-accent)'>
          <h4 className='font-medium'>{isEmployerSetBool ? "Change your company" : "Set up your company"}</h4>
          <div className='flex flex-col gap-2'>
            <label htmlFor='companyName' className='text-xs md:text-sm'>Company name</label>
            <input value={companyInfo.name ?? ""} required onChange={e => setCompanyName(e.target.value)} type='text' id='companyName' placeholder='Mans business' className='text-xs py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' />
          </div>

          <div className='flex flex-col gap-2'>
            <label htmlFor='companyDescription' className='text-xs md:text-sm'>{isEmployerSetBool ? "Change the company description" : "Description"}</label>
            <input value={companyInfo.description ?? ""} required onChange={e => setCompanyDescription(e.target.value)} type='text' id='companyDescription' placeholder='Mans business' className='text-xs py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' />
          </div>

          <div className='flex justify-end gap-2 mt-5 text-xs '>
            <Link to='/home' className='border-(--secondary-colour) border-2 rounded py-1 px-6 font-bold text-(--secondary-colour)'>Back</Link>
            <button type='submit' className={sendData.isPending ? 'bg-(--secondary-colour)/80 text-white/90 py-1 px-6 rounded-sm font-bold' : 'hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors bg-(--secondary-colour) text-white py-1 px-6 rounded-sm font-bold'}>Save</button>
          </div>

        </form>
      </main>
      <footer>
        <p>postings.net</p>
      </footer>

    </div>
  )
}
