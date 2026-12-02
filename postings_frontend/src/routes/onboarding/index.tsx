import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect, useState, type MouseEvent } from 'react'
import type { JobExperience, OnboardingPersonalDetails } from '#/lib/types'
import { verifySession, formatDate, formatDateForDatabase, formatPhoneNumber } from '#/lib/sharedFunctions'
import { useMutation } from '@tanstack/react-query'
import { api } from '#/lib/axios'
import { useForm } from '@tanstack/react-form'
import z from 'zod'
export const Route = createFileRoute('/onboarding/')({
  component: RouteComponent,
  loader: verifySession, // async function that checks if the session is valid
  onError(err) {
    console.log(err)
    throw redirect({ from: "/onboarding/", to: "/auth/login" })
  }
})

function RouteComponent() {
  // schemas
  const personalDetailsFormSchema = z.object({
    name: z.string().min(2, "The name must be at least 2 characters long").regex(/^[\p{L}]+(?:[ '-][\p{L}]+)*$/u, "Invalid name"),
    surname: z.string().min(2, "The surname must be at least 2 characters long").regex(/^[\p{L}]+(?:[ '-][\p{L}]+)*$/u, "Invalid surname"),
    // dateOfBirth: z.date().min(new Date("1900-01-01"), "Insert a valid date").max(new Date(Date.now()), "Insert a valid date"),
    // we transform the string value into a date for later validate the field
    dateOfBirth: z.string().nonempty("Date is required").pipe(z.coerce.date()).pipe(z.date().min(new Date("1900-01-01"), "Insert a valid date").max(new Date(Date.now()), "Insert a valid date")),
    phone: z.string().regex(/^\+?[0-9]{7,15}$/, "Invalid number"),
    cityOfResidence: z.string().min(1, "You must write a valid city name"),
    countryOfResidence: z.string().min(1, "You must insert a valid country name")
  })
  // form configuration 
  const personalDetailForm = useForm({
    defaultValues: {
      name: "",
      surname: "",
      // dateOfBirth: new Date(),
      dateOfBirth: "",
      phone: "",
      cityOfResidence: "",
      countryOfResidence: ""
    },
    validators: {
      onSubmit: personalDetailsFormSchema,
      onBlur: personalDetailsFormSchema,
      // onChange: personalDetailsFormSchema
    },
    onSubmit: function ({ value }) {
      setName(value.name)
      setSurname(value.surname)
      setDateOfBirth(value.dateOfBirth)
      setPhone(value.phone)
      setCity(value.cityOfResidence)
      setCountry(value.countryOfResidence)
      // console.log("Personal details form: ", value)
      switchToJobExperience()
    }

  })
  const personalDetailsForm = function () {
    return (
      <div className='lg:px-40 md:30 px-10 py-10 md:gap-20 gap-5  font-[ibm-sans] flex flex-col-reverse md:flex-row items-center justify-around min-h-screen bg-(--default-bg)'>
        <form onSubmit={e => { e.preventDefault(); personalDetailForm.handleSubmit() }} className='bg-white rounded-lg border-b-3 border-b-(--main-accent) p-7 max-h-fit md:p-10 grow flex flex-col gap-5'>
          <h3 className='font-semibold text-lg'>Let us know more about you</h3>
          {/*input fields*/}
          <div className='flex flex-col gap-1 text-sm'>
            <div className='flex gap-2 min-w-full mt-2'>
              <personalDetailForm.Field name="name" children={(field) => (
                <div className='flex flex-col gap-2 grow'>
                  <label htmlFor={field.name}>Names</label>
                  <input onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} id={field.name} autoComplete='false' type='text' className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='James' />
                  {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
                </div>
              )} />
              <personalDetailForm.Field name='surname' children={(field) => (
                <div className='flex flex-col gap-2 grow'>
                  <label htmlFor={field.name}>Surnames</label>
                  <input onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} id={field.name} autoComplete='false' type='text' className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='Anderson' />
                  {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
                </div>
              )} />
            </div>
            <div className='flex gap-2 min-w-full'>
              <personalDetailForm.Field name="dateOfBirth" children={(field) => (
                <div className='mt-5 flex flex-col gap-2 grow'>
                  <label htmlFor={field.name}>Date of birth</label>
                  <input onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} id={field.name} autoComplete='false' type='date' className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='20/08/1994' />
                  {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
                </div>

              )} />
              <personalDetailForm.Field name='phone' children={(field) => (
                <div className='mt-5 flex flex-col gap-2 grow'>
                  <label htmlFor={field.name}>Phone number</label>
                  <input onChange={(e) => field.handleChange(e.target.value)} id={field.name} onBlur={field.handleBlur} autoComplete='false' type='text' className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='+12 344 573 381' />
                  {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
                </div>

              )} />
            </div>

            <personalDetailForm.Field name='cityOfResidence' children={(field) => (
              <div className='mt-2 flex flex-col gap-2'>
                <label htmlFor={field.name}>City of residence</label>
                <input onChange={(e) => field.handleChange(e.target.value)} id={field.name} onBlur={field.handleBlur} className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='Your company Ltd' />
                {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
              </div>
            )} />
            <personalDetailForm.Field name='countryOfResidence' children={(field) => (
              <div className='mt-2 flex flex-col gap-2'>
                <label htmlFor={field.name}>Country of residence</label>
                <input onChange={(e) => field.handleChange(e.target.value)} id={field.name} onBlur={field.handleBlur} className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='Explain briefly what you did in your job' />
                {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
              </div>
            )} />
          </div>

          {/* submit button */}
          <button type='submit' className='self-end bg-(--secondary-colour) text-white py-2 px-8 rounded-sm font-bold text-sm outline-0 hover:bg-(--secondary-colour)/80 hover:cursor-pointer transition-colors'>Next</button>

        </form>
        <div className='text-center flex md:flex-col md:gap-15 gap-2 grow items-center'>
          <h1 className='md:text-2xl lg:text-3xl text-xl font-[headland-one]'>Postings.net</h1>
          <h5 className='lg:text-2xl md:text-xl text-lg'>Onboarding</h5>
        </div>
      </div>
    )
  }
  const jobExperienceList = function () {

    return (
      <div className='lg:px-40 md:30 px-10 py-10 md:gap-20 gap-5  font-[ibm-sans] flex flex-col-reverse md:flex-row items-center justify-around min-h-screen bg-(--default-bg)'>
        <div className='bg-white rounded-lg border-b-3 border-b-(--main-accent) p-7 max-h-fit md:p-10 grow flex flex-col gap-5'>
          <h3 className='font-semibold text-lg'>Your current job experience</h3>
          {experience.length > 0 ?
            <div>
              <button className='max-w-fit hover:cursor-pointer' onClick={(e) => switchToJobExperienceForm(e)}>+ Add experience</button>
              <div className='max-h-50 overflow-y-scroll gap-2 flex flex-col'>
                {experience.map(element => <div key={element.id} className='border px-2 py-1 rounded'>
                  <p className='font-bold'>{element.position}</p>
                  <p className='text-sm'>{element.company_name}</p>
                  <p className='text-xs'>From {formatDate(element.start_date.toString())} {element.end_date ? `to ${formatDate(element.end_date.toString())}` : ""}</p>
                </div>
                )}
              </div>
            </div>
            :
            <button className='hover:text-black/60 transition-colors max-w-fit hover:cursor-pointer' onClick={(e) => switchToJobExperienceForm(e)}>+ Add experience</button>
          }

          <div className='flex justify-end gap-2 items-center'>
            <button onClick={(e) => switchToPersonalDetailsForm(e)} className='hover:cursor-pointer hover:bg-(--secondary-colour)/10 transition-colors self-end border-2 border-(--secondary-colour) text-(--secondary-colour) py-2 px-8 rounded-sm font-bold text-sm'>Back</button>
            <button onClick={e => confirmData(e)} className='hover:cursor-pointer hover:bg-(--secondary-colour)/90 hover:border-(--secondary-colour)/90 transition-colors self-end bg-(--secondary-colour) text-white border-2 border-(--secondary-colour)  py-2 px-8 rounded-sm font-bold text-sm'>Next</button>
          </div>
        </div>
        <div className='text-center flex md:flex-col md:gap-15 gap-2 grow items-center'>
          <h1 className='md:text-2xl lg:text-3xl text-xl font-[headland-one]'>Postings.net</h1>
          <h5 className='lg:text-2xl md:text-xl text-lg'>Onboarding</h5>
        </div>
      </div>
    )
  }

  const experienceFormSchema = z.object({
    position: z.string().min(2, "The position must be valid"),
    // z.date().min(new Date("1900-01-01"), { error: "The start date must be valid" })
    // startDate: z.date(),
    startDate: z.string().nonempty("This field is required").pipe(z.coerce.date()).pipe(z.date().min(new Date("1900-01-01"), "Invalid date")),

    // z.date().max(new Date(Date.now()), { error: "The end date must be valid" })
    endDate: z.string().refine(value => {
      if (value == "") {
        return true
      }
      let nEndDate = new Date(value)
      return nEndDate.getTime() > Date.now()
    }, { error: "You must insert a valid date" }),
    companyName: z.string().min(1, "The company name must be valid"),
    description: z.string()
  })

  const experienceForm = useForm({

    defaultValues: {
      position: "",
      startDate: "",
      endDate: "",
      companyName: "",
      description: ""
    },
    validators: {
      onSubmit: experienceFormSchema,
      onBlur: experienceFormSchema
    },
    onSubmit: function ({ value }) {
      setPosition(value.position)
      setStartDate(value.startDate)
      if (value.endDate != "") {
        setEndDate(value.endDate)
      }
      setCompany(value.companyName)
      setDescription(value.description)
      switchToJobExperience(undefined, true)
      // console.log("experience form: ", value)
    }
  })
  const jobExperienceForm = function () {
    return (
      <div className='lg:px-40 md:30 px-10 py-10 md:gap-20 gap-5  font-[ibm-sans] flex flex-col-reverse md:flex-row items-center justify-around min-h-screen bg-(--default-bg)'>
        <form onSubmit={(e) => { e.preventDefault(); experienceForm.handleSubmit() }} className='bg-white rounded-lg border-b-3 border-b-(--main-accent) p-7 max-h-fit md:p-10 grow flex flex-col gap-5'>
          <h3 className='font-semibold text-lg'>Add new job experience</h3>
          {/*input fields*/}
          <div className='flex flex-col gap-1 text-sm'>
            <experienceForm.Field name='position' children={(field) => (
              <div className='mt-2 flex flex-col gap-2'>
                <label htmlFor={field.name}>Position name</label>
                <input onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} id={field.name} className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='Professional brick layer' />
                {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
              </div>
            )} />
            <div className='flex gap-2 min-w-full'>
              <experienceForm.Field name='startDate' children={(field) => (
                <div className='mt-5 flex flex-col gap-2 grow'>
                  <label htmlFor={field.name}>Start date</label>
                  <input onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} id={field.name} autoComplete='false' type='date' className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='super secret password' />
                  {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
                </div>
              )} />
              <experienceForm.Field name="endDate" children={(field) => (
                <div className='mt-5 flex flex-col gap-2 grow'>
                  <label htmlFor={field.name}>End date</label>
                  <input onChange={(e) => field.handleChange(e.target.value)} id={field.name} onBlur={field.handleBlur} autoComplete='false' type='date' className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='super secret password' />
                  {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
                </div>
              )} />
            </div>

            <experienceForm.Field name='companyName' children={(field) => (
              <div className='mt-2 flex flex-col gap-2'>
                <label htmlFor={field.name}>Company name</label>
                <input onChange={(e) => field.handleChange(e.target.value)} id={field.name} onBlur={field.handleBlur} className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='Your company Ltd' />
                {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
              </div>
            )} />
            <experienceForm.Field name='description' children={field => (
              <div className='mt-2 flex flex-col gap-2'>
                <label htmlFor={field.name} >Description</label>
                <input onChange={(e) => field.handleChange(e.target.value)} id={field.name} onBlur={field.handleBlur} className='py-1 px-2 border-[0.5px] rounded bg-(--input-accent) border-(--main-accent) outline-0' placeholder='Explain briefly what you did in your job' />
                {field.state.meta.errors.length > 0 && field.state.meta.isTouched && <span className='text-red-800'>{field.state.meta.errors[0]?.message}</span>}
              </div>
            )} />
          </div>

          {/* submit button */}
          <div className='flex justify-end gap-2'>
            <button onClick={(e) => switchToJobExperience(e)} className='hover:cursor-pointer  text-(--secondary-colour) border-3 border-(--secondary-colour) py-2 px-8 rounded-sm font-bold text-sm'>Back</button>
            <button type='submit' className='hover:cursor-pointer  hover:bg-(--secondary-colour)/80 bg-(--secondary-colour) text-white py-2 px-8 rounded-sm font-bold text-sm'>Save</button>
          </div>

        </form>
        <div className='text-center flex md:flex-col md:gap-15 gap-2 grow items-center'>
          <h1 className='md:text-2xl lg:text-3xl text-xl font-[headland-one]'>Postings.net</h1>
          <h5 className='lg:text-2xl md:text-xl text-lg'>Onboarding</h5>
        </div>
      </div>
    )
  }
  const confirmData = function (e: any) {
    e.preventDefault()
    if (personalDetails) {
      sendData.mutate({ jobExperience: experience, personalDetails: personalDetails })
    } else {
      console.log("Nothing set as personal details")
    }
  }
  const sendData = useMutation({
    mutationFn: (onboardingData: { jobExperience: JobExperience[], personalDetails: OnboardingPersonalDetails }) => {
      return api.post("/user/onboard", onboardingData)
    },
    onSuccess: () => {
      navigate({ to: "/home" })
    }
  })
  const navigate = useNavigate({ from: "/onboarding/" })
  const [experience, setExperience] = useState<(JobExperience & { id: string })[]>([])
  const [position, setPosition] = useState<string>("")
  const [start_date, setStartDate] = useState<string>("")
  const [end_date, setEndDate] = useState<string>("")
  const [company, setCompany] = useState<string>("")
  const [description, setDescription] = useState<string>("")
  const [currentPage, setCurrentPage] = useState<string>("personalDetails")
  const [triggerUpdate, setTriggerUpdate] = useState<boolean>(false) // used to indicate the page to update the values of the experience list

  // data for personal details

  const [name, setName] = useState<string>("")
  const [surname, setSurname] = useState<string>("")
  const [dateOfBirth, setDateOfBirth] = useState<string | Date>("")
  const [country, setCountry] = useState<string>("")
  const [city, setCity] = useState<string>("")
  const [personalDetails, setPersonalDetails] = useState<OnboardingPersonalDetails>()
  const [phone, setPhone] = useState<string>("")

  /*
  const saveNewJobExperience = function (e: any) {
    e.preventDefault()
    let te: JobExperience & { id: string } = {
      id: crypto.randomUUID(),
      position: position,
      start_date: start_date,
      end_date: end_date,
      company_name: company,
      description: description
    }
    // experience.push(te)
    setExperience((prevExperience) => [...prevExperience, te])
    switchToJobExperience(e)
  }
  const returnToExperienceList = function (e: any) {
    e.preventDefault()
    switchToJobExperience(e)
  }
  const switchToJobExperienceForm = function (e: any) {
    e.preventDefault()
    setPage(jobExperienceForm())
  }
  const switchToJobExperience = function (e: any) {
    e.preventDefault()
    setPage(jobExperienceList())
  }
  */
  const switchToJobExperienceForm = function (e: React.MouseEvent<HTMLButtonElement, globalThis.MouseEvent>) {
    e.preventDefault()
    setCurrentPage("experienceForm")

  }
  const switchToPersonalDetailsForm = function (e: React.MouseEvent<HTMLButtonElement, globalThis.MouseEvent>) {
    e.preventDefault()
    setCurrentPage("personalDetails")

  }
  // tracked fields for creating a job experience
  const switchToJobExperience = function (e?: React.MouseEvent<HTMLButtonElement, globalThis.MouseEvent>, addChanges: boolean = false) {
    if (e) {
      e.preventDefault()
    }
    if (addChanges) {
      setTriggerUpdate(true)
    }
    setTimeout(() => {
      setCurrentPage("experienceList")
    }, 500)
  }

  // page switching
  useEffect(() => {
    switch (currentPage) {
      case "personalDetails":
        setPage(personalDetailsForm())
        break;
      case "experienceList":
        setPersonalDetails({
          name: name,
          surname: surname,
          city_of_residence: city,
          country: country,
          phone: formatPhoneNumber(phone),
          date_of_birth: formatDateForDatabase(new Date(dateOfBirth))
        })
        console.log(personalDetails)
        setPage(jobExperienceList())
        break;
      case "experienceForm":
        setPage(jobExperienceForm())
        break;
      default:
        setPage(personalDetailsForm())
        break;
    }


  }, [currentPage])
  useEffect(() => {
    if (triggerUpdate) {
      let newExperience: JobExperience & { id: string } = {
        id: crypto.randomUUID(),
        company_name: company,
        position: position,
        start_date: formatDateForDatabase(new Date(start_date)),
        description: description ?? "",
        end_date: end_date && end_date != "" ? formatDateForDatabase(new Date(end_date)) : undefined
      }
      setExperience((previousExperience) => [...previousExperience, newExperience])
      setTriggerUpdate(false)
    }

  }, [triggerUpdate])

  const [page, setPage] = useState(personalDetailsForm())
  return (
    <>
      {page}
    </>

  )
}
