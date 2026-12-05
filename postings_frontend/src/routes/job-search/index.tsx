import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { TitleSection } from '../home/listings'
import type { JobPost, Company } from '#/lib/types'
import { verifySession } from '#/lib/sharedFunctions'
import { api } from '#/lib/axios'

export const Route = createFileRoute('/job-search/')({
  component: RouteComponent,
  loader: async function () {
    try {
      await verifySession()
    } catch (error) {
      throw redirect({ from: "/job-search/", to: "/auth/login" })
    }
    const parameters: { pageSize: number, pageNumber: number } = { pageSize: 4, pageNumber: 1 }
    const { data } = await api.post<{ offers: JobPost[], page: number, totalPageCount: number }>("/job/offers", parameters)
    return { jobOffers: data }
  }
})

function RouteComponent() {
  const [pageName, setPageName] = useState("Job Search")
  const [jobOfferList, setJobOfferList] = useState(Route.useLoaderData().jobOffers.offers)
  const jobOfferPageInfo = { page: Route.useLoaderData().jobOffers.page, totalPageCount: Route.useLoaderData().jobOffers.totalPageCount }
  const [focusedOffer, setFocusedOffer] = useState(jobOfferList[0])
  const Navbar = function () {
    return (
      <nav className='flex gap-2 justify-end text-xs'>
        <Link to='/home' className='hover:cursor-pointer'>Control Panel</Link>
        <p>/</p>
        <span className='text-(--main-accent) font-medium'>{pageName}</span>
      </nav>
    )
  }
  const SearchBar = function () {
    return (
      <form className='flex justify-between items-center py-5 px-10 w-full bg-white rounded border-b-3 border-b-(--secondary-accent)'>
        <div className='flex gap-5 shrink'>
          <label className='font-medium' htmlFor='searchbar'>Search <input className='bg-(--input-accent) border rounded outline-0 ml-3 text-sm py-0.5 px-2' placeholder='Web development' id='searchbar' />  </label>
          <button type='submit' className='hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors text-[0.6rem] bg-(--secondary-colour) rounded font-medium text-white px-3 py-1'>Submit</button>
        </div>
        <div className='flex gap-3'>
          <p className='font-medium'>Filters</p>
          <div className='text-xs flex gap-1 items-center'>
            <p className=' grow'>From</p>
            <input type='date' className=' shrink-2 bg-(--input-accent) border rounded outline-0 py-0.5 px-2' />
          </div>
          <div className='flex gap-1 text-xs items-center'>
            <p>to</p>
            <input type='date' className=' shrink-2 bg-(--input-accent) border rounded outline-0  py-0.5 px-2' />
          </div>
        </div>
      </form>
    )
  }
  const evalYears = (years: number) => {
    if (years == 1) {
      return "year"
    } else {
      return "years"
    }
  }
  const JobCard = function ({ jobData }: { jobData: JobPost }) {
    const { title, experience_required, company, id } = jobData
    return (
      <div key={id} onClick={() => setFocusedOffer(jobData)} className='flex flex-col hover:cursor-pointer gap-1 shrink rounded-lg md:p-4 p-2 border '>
        <p className='text-[1.2rem] font-medium'>{title != "" ? title : "Unavailable"}</p>
        <p className='text-sm'>{company?.name ? company.name : "Unavailable"}</p>
        <p className='text-xs font-light'>Experience: {Number(experience_required) > 0 ? `${String(experience_required)} ${evalYears(Number(experience_required))} minimum` : "Not required"}</p>
      </div>
    )

  }
  const JobList = function ({ jobOffers, page, totalPageCount }: { jobOffers: JobPost[], page: number, totalPageCount: number }) {
    let formattedPageNumber = ++page; // this is to normalize the display of the page number. (page 0 is page 1)
    return (
      <div className='bg-white md:p-6 p-2 overflow-hidden grow-4 flex flex-col   gap-2 rounded-lg border-b-3 border-b-(--main-accent)'>
        <p>Showing items {1 * formattedPageNumber} - {jobOffers.length * formattedPageNumber} of {jobOffers.length * totalPageCount} {jobOffers.length * totalPageCount > 1 ? "results" : "result"}</p>
        <div className='grid gap-2 grid-cols-1 grid-rows-4'>
          {jobOffers.map(item => JobCard({ jobData: item }))}
        </div>
        <div className='flex gap-2 text-xs'>
          <button className={--formattedPageNumber == 0 ? "text-gray-400 " : "hover:cursor-pointer"} disabled={formattedPageNumber == 0}>Previous</button>
          <button className={formattedPageNumber < totalPageCount ? "text-gray-400" : ""} disabled={formattedPageNumber < totalPageCount}>Next</button>
        </div>
      </div>
    )
  }
  const JobDetails = function ({ jobData }: { jobData: JobPost }) {
    const { title, experience_required, company, description } = jobData
    return (
      <div className='flex flex-col gap-5 shrink max-h-135 md:p-6 p-2 bg-white rounded-lg border-b-3 border-b-(--main-accent)'>
        <div>
          <p className='font-bold text-xl md:text-2xl '>{title ?? "Unknown title"}</p>
          <p className='font-medium'>{company ? company.name : "Unavailable"}</p>
          <p className='text-sm'>Minimum Experience: {Number(experience_required) > 0 ? `${experience_required} ${evalYears(Number(experience_required))} minimum` : "Not required"} </p>
        </div>
        <hr className='bg-gray-300 border-0 h-0.5 rounded my-2' />
        <p className='text-sm font-light whitespace-pre-wrap overflow-y-auto'>
          {description}
        </p>
      </div>
    )
  }


  return (
    <div className='flex flex-col justify-between items-center md:items-start min-h-screen bg-(--default-bg) font-[ibm-sans]'>
      <div className='flex flex-col grow md:shrink-0 lg:py-10 lg:px-20 py-10 px-5 justify-between md:justify-start gap-10 w-full'>
        <div className='w-full '>
          <TitleSection sectionName={pageName} />
        </div>
        <main className='grow flex flex-col gap-5  md:px-10  items-center md:items-start justify-center md:justify-start'>
          <div className='flex w-full flex-col gap-2 shrink'>
            <Navbar />
            <SearchBar />
          </div>
          {/* Section for jobs */}
          {/* w-full flex flex-col md:flex-row gap-5 md:gap-10 justify-start md:justify-between */}
          <div className='w-full flex flex-col  gap-5 md:gap-10 justify-start md:grid md:grid-cols-[350px_minmax(900px,1fr)]'>
            <JobList page={jobOfferPageInfo.page} totalPageCount={jobOfferPageInfo.totalPageCount} jobOffers={jobOfferList}></JobList>
            <JobDetails jobData={focusedOffer} />

          </div>

        </main>
      </div>

      <footer className='text-xs px-30 py-5'>postings.net</footer>
    </div>

  )
}
