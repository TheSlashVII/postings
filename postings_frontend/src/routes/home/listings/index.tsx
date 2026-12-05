import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import type { JobPost } from '#/lib/types.ts'
import { useEffect, useState } from 'react'
import { verifySession } from '#/lib/sharedFunctions'
import { api } from '#/lib/axios'
import { useMutation, useQuery } from '@tanstack/react-query'

export const Route = createFileRoute('/home/listings/')({
  component: RouteComponent,
  loader: async function () {
    try {
      await verifySession()
    } catch (error) {
      throw redirect({ from: "/home/listings/", to: "/auth/login" })
    }
    // let listings = await api.post<{ offers: JobPost[], page: number, totalPageCount: number }>("/job/offers")
    /*
    if (listings.status == 200) {
      sessionStorage.setItem("job_offers", JSON.stringify(listings.data))
    }
    */
    // return listings.data
  }
})


export function ListingCardCandidate({ listingData }: { listingData: JobPost }) {

  let formattedDate = new Date(listingData.created_date?.toString()!)
  return (
    <div key={listingData.id} className='h-fit border rounded p-2'>
      <p className='text-sm font-bold'>{listingData.title}</p>
      <p className='text-[0.7rem] font-semibold'>{listingData.company?.name}</p>
      <p className='text-[0.6rem]'>Status: <span className='font-semibold'>{listingData.post_status}</span> </p>
      <p className='text-[0.6rem]'>{`Date created: ${formattedDate.toLocaleString().split(', ')[0]}`}</p>
    </div>
  )
}

export function ListingCard({ listingData, triggerRefetchFn }: { listingData: JobPost, triggerRefetchFn?: Function }) {
  let formattedDate = new Date(listingData.created_date?.toString()!)
  // let navigate = useNavigate({})
  const deletePost = useMutation({
    mutationFn: async function (id: string) {
      return api.delete(`/job/offer/${id}`)
    },
    onSuccess() {
      // throw redirect({ from: "/home/listings/", to: "/home/listings" })
      // throw redirect({ to: "/home/listings" })
      if (triggerRefetchFn) {
        triggerRefetchFn()
      }
    }
  })
  const manageUrl = `/home/listings/manage/${listingData.id}`
  return (
    <div key={listingData.id} className='h-fit border rounded p-2'>
      <p className='text-sm font-bold'>{listingData.title}</p>
      <p className='text-[0.7rem] font-semibold'>{listingData.company?.name}</p>
      <p className='text-[0.6rem]'>Status: <span className='font-semibold'>{listingData.post_status}</span> </p>
      <p className='text-[0.6rem]'>{`Date created: ${formattedDate.toLocaleString().split(', ')[0]}`}</p>
      <div className='flex gap-2 w-full mt-1'>
        <button onClick={() => deletePost.mutate(listingData.id!)} className='hover:cursor-pointer rounded border-2  border-(--secondary-colour) hover:bg-gray-100 transition-colors font-semibold text-sm text-(--secondary-colour) px-4 py-1'>Delete</button>
        <Link to={manageUrl} className='rounded bg-(--secondary-colour) font-semibold text-white text-sm px-4 py-1 hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors'>Manage</Link>
      </div>
    </div>
  )


}
// this component requires a route that retrieves the offers with this structure: {page:number, totalPageCount: number, offers:JobPost[]}
export function ListingsGrid({ accountType, }: { accountType: "employer" | "candidate" }) {
  const [localJobOffers, setLocalJobOffers] = useState<JobPost[]>([])
  const [localJobOfferPageInfo, setLocalJobOfferPageInfo] = useState<{ page: number, totalPageCount: number }>({ page: 0, totalPageCount: 0 })
  const initialOffersFetch = useQuery({
    queryKey: ["offers"],
    queryFn: async function () {
      const { data } = await api.post<{ offers: JobPost[], page: number, totalPageCount: number }>("/job/offers")
      return data
    },
    refetchOnMount: true,
    refetchOnReconnect: true
  })
  useEffect(() => {
    if (initialOffersFetch.data) {
      setLocalJobOfferPageInfo({ page: initialOffersFetch.data.page, totalPageCount: initialOffersFetch.data.totalPageCount })
      setLocalJobOffers(initialOffersFetch.data.offers)
    }
  }, [initialOffersFetch.data])
  return (
    <div className='bg-white px-5 py-3 gap-2 flex flex-col justify-between grow w-full rounded border-b-3 border-b-(--main-accent)'>
      {accountType == "employer" ?
        <p className='shrink'>{localJobOffers.length > 0 ? "Available Listings" : ""}</p>
        :
        <p className='shrink'>{localJobOffers.length > 0 ? "Applied positions" : ""}</p>
      }

      {initialOffersFetch.data && initialOffersFetch.data.offers.length > 0 ?
        <div className='grid grid-cols-1 md:grid-cols-2 md:grid-rows-6 lg:grid-cols-4 lg:grid-rows-3 w-full gap-2 grow'>
          {
            accountType == "employer" ?
              localJobOffers.map(item => (<ListingCard key={item.id ?? crypto.randomUUID()} triggerRefetchFn={initialOffersFetch.refetch} listingData={item} />))
              :
              localJobOffers.map(item => (<ListingCardCandidate key={item.id ?? crypto.randomUUID()} listingData={item} />))
          }
        </div>
        :
        <div className='w-full grow flex items-center justify-center'>
          <p>No job offers available</p>
        </div>
      }
      <div className='shrink'>Page {`${++localJobOfferPageInfo.page} of ${localJobOfferPageInfo.totalPageCount == 0 ? 1 : localJobOfferPageInfo.totalPageCount}`}</div>


    </div>
  )

}
// some pages depend on this component
export function TitleSection({ sectionName }: { sectionName: string }) {
  return (
    <div className='shrink-2 flex justify-center gap-3 md:justify-between items-center px-10 '>
      <p className='font-[headland-one] lg:text-3xl text-lg'>Postings.net</p>
      <p className='text-sm lg:text-2xl'>{sectionName}</p>
    </div>
  )
}
function RouteComponent() {
  const navigate = useNavigate({ from: "/home/listings/" })
  const [pageName, setPageName] = useState<string>("Listings")
  const [jobOfferPageInfo, setJobOfferPageInfo] = useState<{ page: number, totalPageCount: number }>({ page: 0, totalPageCount: 0 })
  const [jobOffersRetrieved, setJobOffers] = useState<JobPost[]>([])
  /*
  const initialOffersFetch = useQuery({
    queryKey: ["offers"],
    queryFn: async function () {
      const { data } = await api.post<{ offers: JobPost[], page: number, totalPageCount: number }>("/job/offers")
      return data
    }
  })
  */

  /*
  useEffect(() => {
    if (initialOffersFetch.isSuccess) {
      setJobOfferPageInfo({ page: initialOffersFetch.data.page, totalPageCount: initialOffersFetch.data.totalPageCount })
      setJobOffers(initialOffersFetch.data.offers)
    }
  }, [initialOffersFetch.status])
  */
  function Navbar() {
    return (
      <nav className='flex gap-2 justify-end text-xs'>
        <button className='hover:cursor-pointer' onClick={() => navigate({ to: "/home" })}>Control Panel</button>
        <p>/</p>
        <span className='text-(--main-accent) font-medium'>{pageName}</span>
      </nav>
    )
  }
  function SearchBar() {
    return (
      <form className='flex justify-between items-center py-5 px-10 w-full bg-white rounded border-b-3 border-b-(--secondary-accent)'>
        <div className='flex gap-5 shrink'>
          <label className='font-medium' htmlFor='searchbar'>Search <input className='bg-(--input-accent) border rounded outline-0 ml-3 text-sm py-0.5 px-2' placeholder='Web development' id='searchbar' />  </label>
          <button type='submit' className='hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors text-[0.6rem] bg-(--secondary-colour) rounded font-medium text-white px-3 py-1'>Submit</button>
        </div>
        <div className='flex gap-3'>
          <p className='font-medium'>Filters</p>
          <div className='text-xs flex gap-1 items-center'>
            <label className=' grow'>From</label>
            <input type='date' className=' shrink-2 bg-(--input-accent) border rounded outline-0 py-0.5 px-2' />
          </div>
          <div className='flex gap-1 text-xs items-center'>
            <label>to</label>
            <input type='date' className=' shrink-2 bg-(--input-accent) border rounded outline-0  py-0.5 px-2' />
          </div>
        </div>
      </form>
    )
  }

  return (
    <div className='flex flex-col justify-between items-center md:items-start min-h-screen bg-(--default-bg) font-[ibm-sans]'>
      <div className='flex flex-col grow md:shrink-0 lg:py-10 lg:px-20 py-10 px-5 justify-between md:justify-start gap-10 w-full'>
        <div className='flex flex-col justify-between'>
          <TitleSection sectionName={pageName} />
        </div>
        <main className='grow-2 flex flex-col gap-5  md:px-10  items-center md:items-start justify-center md:justify-start'>
          <div className='flex w-full flex-col gap-2 shrink'>
            <Navbar />
            <SearchBar />
          </div>
          <ListingsGrid accountType='employer' />

        </main>
      </div>

      <footer className='text-xs px-30 py-5'>postings.net</footer>
    </div>)
}
