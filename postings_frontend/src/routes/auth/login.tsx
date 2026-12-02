import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { api, apiPublic } from '#/lib/axios'
import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { useForm } from '@tanstack/react-form'
import z from 'zod'
export const Route = createFileRoute('/auth/login')({
  component: RouteComponent,
})
function RouteComponent() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate({ from: "/auth/login" })
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const checkAccountStatus = useMutation({
    mutationFn: async function () {
      const { data } = await api.post<{ isUserNew: boolean }>("/user/account_setup/status")
      return data;
    },
    onSuccess(data) {
      if (data.isUserNew) {
        navigate({ to: "/onboarding" })
      } else {
        navigate({ to: "/home" })
      }
    }
  })
  const sendData = useMutation({
    mutationFn: (credentials: { email: string, password: string }) => { return apiPublic.post<{ accessToken: string }>("/auth/login", credentials) },
    onSuccess(data) {
      localStorage.setItem("token", data.data.accessToken)
      checkAccountStatus.mutate()
    },
    onError(error: AxiosError) {
      if (error.code == "ERR_NETWORK") {
        // console.log("reached")
        setToastMessage("Something went wrong. Try again later.")
        return
      }
      // @ts-ignore
      setToastMessage(error.response.data.message)
    }
  })
  const handleSubmit = (e: any) => {
    e.preventDefault()
    setToastMessage(null)
    sendData.mutate({ email: email, password: password })
  }
  // validation
  const formValidation = z.object({
    email: z.email("You must insert a valid email").min(5),
    password: z.string("A password must be at least 7 characters long").min(7)
  })
  // form
  const loginForm = useForm({
    defaultValues: {
      email: "",
      password: ""
    },
    validators: {
      onSubmit: formValidation,
      onBlur: formValidation
    },
    onSubmit: async function ({ value }) {
      setToastMessage(null)
      sendData.mutate(value)
    }
  })

  return <div className='lg:px-40 md:30 px-10 py-10 md:gap-20 gap-5  font-[ibm-sans] flex flex-col-reverse md:flex-row items-center justify-around min-h-screen bg-(--default-bg)'>
    <form onSubmit={e => { e.preventDefault(); loginForm.handleSubmit() }} className='bg-white rounded-lg border-b-3 border-b-(--main-accent) p-7 max-h-fit md:p-10 grow flex flex-col gap-5'>
      <h3 className='font-semibold text-lg'>Login</h3>
      {/*input fields*/}
      <div className='flex flex-col gap-5 text-sm'>
        <loginForm.Field name='email' children={(field) => (
          <div className='mt-5 flex flex-col gap-2'>
            <label htmlFor={field.name}>Email</label>
            <input value={field.state.value} name={field.name} type='email' onChange={(e) => field.handleChange((e.target.value))} onBlur={field.handleBlur} id={field.name} className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='example@email.com' />
            {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
          </div>
        )} />
        <loginForm.Field name='password' children={(field) => (
          <div className='mt-5 flex flex-col gap-2'>
            <label htmlFor={field.name}>Password</label>
            <input name={field.name} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} id={field.name} autoComplete='false' type='password' className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='super secret password' />
            {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
          </div>
        )} />

      </div>
      {/* Other links */}
      <div className='flex flex-col gap-2 mb-5 text-xs'>
        <p>Don’t have an account yet? Get one <Link to='/auth/register' className='text-(--secondary-colour) font-bold hover:text-(--secondary-colour)/70 transition-colors'>here.</Link> </p>
      </div>
      <p className='text-red-800 text-sm max-w-100'>{toastMessage ?? ""}</p>
      {/* submit button */}
      <button disabled={sendData.isPending} type='submit' className={sendData.isPending ? 'self-end bg-(--secondary-colour)/80 text-white/90 py-2 px-8 rounded-sm font-bold text-sm' : 'hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors self-end bg-(--secondary-colour) text-white py-2 px-8 rounded-sm font-bold text-sm'}>Submit</button>

    </form>
    <div className='text-center flex md:flex-col md:gap-15 gap-2 grow items-center'>
      <h1 className='md:text-2xl lg:text-3xl text-xl font-[headland-one]'>Postings.net</h1>
      <h5 className='lg:text-2xl md:text-xl text-lg'>Welcome</h5>
    </div>


  </div>
}
