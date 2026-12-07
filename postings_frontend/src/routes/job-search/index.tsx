import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { TitleSection } from '../home/listings'
import type { JobPost, Company } from '#/lib/types'
import { verifySession } from '#/lib/sharedFunctions'
import { api } from '#/lib/axios'
import { useMutation, useQuery } from '@tanstack/react-query'

export const Route = createFileRoute('/job-search/')({
  component: RouteComponent,
  loader: async function () {
    try {
      await verifySession()
    } catch (error) {
      throw redirect({ from: "/job-search/", to: "/auth/login" })
    }

    const parameters: { pageSize: number, pageNumber: number } = { pageSize: 4, pageNumber: 0 }
    const { data } = await api.post<{ offers: JobPost[], page: number, totalPageCount: number, totalItems: number }>("/job/search/offers", parameters)
    return data

  },
  shouldReload: true,
  gcTime: 0,
  preloadStaleTime: 0,
  preloadGcTime: 0,
})

function RouteComponent() {
  const [qrPageNumber, setQueryPageNumber] = useState(Route.useLoaderData().page)
  const jobOfferListQuery = useQuery({
    queryKey: ["offerList"],
    queryFn: async function () {
      const parameters: { pageSize: number, pageNumber: number } = { pageSize: 4, pageNumber: qrPageNumber }
      const { data } = await api.post<{ offers: JobPost[], page: number, totalPageCount: number, totalItems: number }>("/job/search/offers", parameters)
      return data
    },
    refetchOnMount: true,
    refetchOnReconnect: true,
    enabled: false
  })
  const [pageName, setPageName] = useState("Job Search")
  const [jobOfferList, setJobOfferList] = useState<JobPost[] | null>(Route.useLoaderData().offers)
  const [jobOfferPageInfo, setJobOfferPageInfo] = useState({ totalItems: Route.useLoaderData().totalItems, page: Route.useLoaderData().page, totalPageCount: Route.useLoaderData().totalPageCount })
  const [focusedOffer, setFocusedOffer] = useState<JobPost | null>(jobOfferList ? jobOfferList[0] : null)
  // update values on mount 

  useEffect(() => {
    if (jobOfferListQuery.data) {
      setJobOfferList(jobOfferListQuery.data.offers)
      setJobOfferPageInfo({ page: jobOfferListQuery.data.page, totalItems: jobOfferListQuery.data.totalItems, totalPageCount: jobOfferListQuery.data.totalPageCount })
      if (!focusedOffer && jobOfferList && jobOfferList.length > 0) {
        setFocusedOffer(jobOfferList[0])
      }
    }
  }, [jobOfferListQuery.data])

  const handleRefetch = function (page: number) {
    if (page < 0) {
      setQueryPageNumber(0)
    } else {
      setQueryPageNumber(page)
    }
    setTimeout(() => {
      //  we add a little delay for react to have time to change the value of the queryPageNumber
      jobOfferListQuery.refetch()
    }, 500)
  }


  // other components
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
      <form className='flex justify-between items-center py-5 px-10 w-full bg-white rounded-lg border-b-3 border-b-(--secondary-accent)'>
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
    const { title, experience_required, company } = jobData
    return (
      <div onClick={() => setFocusedOffer(jobData)} className='flex flex-col hover:cursor-pointer gap-1 shrink rounded-lg md:p-4 p-2 border '>
        <p className='text-[1.2rem] font-medium'>{title != "" ? title : "Unavailable"}</p>
        <p className='text-sm'>{company?.name ? company.name : "Unavailable"}</p>
        <p className='text-xs font-light'>Experience: {Number(experience_required) > 0 ? `${String(experience_required)} ${evalYears(Number(experience_required))} minimum` : "Not required"}</p>
      </div>
    )

  }
  const JobList = function ({ jobOffers, page, totalPageCount, totalItems }: { jobOffers: JobPost[], page: number, totalPageCount: number, totalItems: number }) {
    const [currentPage, setCurrentPage] = useState(page)
    const changePage = function (mode: "Increment" | "Decrement") {
      let newPage = currentPage ?? 0
      if (mode == "Increment") {
        // console.log(`Incrementing value in 1: ${++newPage}`)
        return newPage == 0 ? 1 : ++newPage
      } else {
        // console.log(`Decrement value in 1 ${--newPage}`)
        return newPage == 0 ? 0 : --newPage
      }
    }
    let itemNumberFirst = currentPage == 0 ? (currentPage + 1) : ((currentPage) * 4) + 1
    let totalItemsInPage = itemNumberFirst + jobOffers.length - 1
    return (
      <div className='bg-white md:p-6 p-2 overflow-hidden grow-4 flex flex-col   gap-2 rounded-lg border-b-3 border-b-(--main-accent)'>
        { /* <p>Showing items {((formattedPageNumber - 1) * 4) == 0 ? 1 : (formattedPageNumber - 1) * 4} - {jobOffers.length * formattedPageNumber} of {totalItems} {jobOffers.length * totalPageCount > 1 ? "results" : "result"}</p> */}
        { /*<p>Showing items {itemNumberFirst} - {jobOffers.length * (currentPage > 0 ? currentPage : 1)}  of {totalItems}  </p>  */}

        <p>Showing items {itemNumberFirst} - {totalItemsInPage}  of {totalItems}  </p>


        <div className='grid gap-2 grid-cols-1 grid-rows-4'>
          {jobOffers.map(item => <JobCard key={item.id} jobData={item} />)}
        </div>
        <div className='flex gap-2 text-xs'>
          <button onClick={() => { handleRefetch(changePage("Decrement")) }} className={currentPage == 0 ? "text-gray-400 " : "hover:cursor-pointer"} disabled={currentPage == 0}>Previous</button>
          <button onClick={() => { handleRefetch(changePage("Increment")) }} className={(currentPage + 1) == totalPageCount ? "text-gray-400" : "hover:cursor-pointer"} disabled={(currentPage + 1) == totalPageCount}>Next</button>
        </div>
      </div>
    )
  }
  const JobDetails = function ({ jobData }: { jobData: JobPost }) {
    const { title, experience_required, company, description, id } = jobData
    // add a use query to check the status of the offer
    const offerStatus = useQuery({
      queryKey: ["offer_status"],
      queryFn: async function () {
        const { data } = await api.post<{ applied: boolean }>("/job/offer/status", { id_post: id })
        return data
      },
      refetchOnMount: true,
      gcTime: 0
    })
    const applyToOffer = useMutation({
      mutationKey: ["offer_apply"],
      mutationFn: async function () {
        const { data } = await api.post<{ message: string, applied: boolean }>("/job/offer/signup", { id_post: id })
        return data
      },
      gcTime: 0
    })
    const [applied, setAppliedState] = useState(false)

    useEffect(() => {
      if (applyToOffer.data) {
        setAppliedState(applyToOffer.data.applied)
      } else if (offerStatus.data) {
        setAppliedState(offerStatus.data.applied)
      }

    }, [applyToOffer.data, offerStatus.data])

    return (
      <div className='flex flex-col gap-5 shrink max-h-139 md:p-6 p-2 bg-white rounded-lg border-b-3 border-b-(--main-accent)'>
        <div>
          <p className='font-bold text-xl md:text-2xl '>{title ?? "Unknown title"}</p>
          <p className='font-medium'>{company ? company.name : "Unavailable"}</p>
          <p className='text-sm'>Minimum Experience: {Number(experience_required) > 0 ? `${experience_required} ${evalYears(Number(experience_required))} minimum` : "Not required"} </p>
        </div>
        <hr className='bg-gray-300 border-0 h-0.5 rounded my-2' />
        <p className='grow text-sm font-light whitespace-pre-wrap overflow-y-auto'>
          {description}
        </p>
        <button onClick={() => applyToOffer.mutate()} className={applyToOffer.isPending || applied ? 'self-end bg-(--secondary-colour)/80 text-white/90 py-2 px-4 rounded-sm font-bold text-sm' : 'hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors self-end bg-(--secondary-colour) text-white py-2 px-4 rounded-sm font-bold text-sm'} disabled={applyToOffer.isPending || applied}>{applied ? "You have already applied for this offer" : "Apply to offer"} </button>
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
          {
            jobOfferList && focusedOffer ?
              <div className='w-full flex flex-col  gap-5 md:gap-10 justify-start md:grid md:grid-cols-[350px_minmax(900px,1fr)]'>
                <JobList totalItems={jobOfferPageInfo.totalItems} page={jobOfferPageInfo.page} totalPageCount={jobOfferPageInfo.totalPageCount} jobOffers={jobOfferList}></JobList>
                <JobDetails jobData={focusedOffer} />

              </div>
              :
              <p>Nothing here</p>


          }

        </main>
      </div>

      <footer className='text-xs px-30 py-5'>postings.net</footer>
    </div>

  )
}
