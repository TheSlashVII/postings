import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import type { JobPost } from '#/lib/types.ts'
import { useState } from 'react'
import { verifySession } from '#/lib/sharedFunctions'
import { api } from '#/lib/axios'
import { useMutation } from '@tanstack/react-query'

export const Route = createFileRoute('/home/listings/')({
  component: RouteComponent,
  loader: async function () {
    try {
      await verifySession()
    } catch (error) {
      throw redirect({ from: "/home/listings/", to: "/auth/candidates/login" })
    }
    let listings = await api.get<{ offers: JobPost[], page: number, totalPageCount: number }>("/job/offers")
    /*
    if (listings.status == 200) {
      sessionStorage.setItem("job_offers", JSON.stringify(listings.data))
    }
    */
    return listings.data
  }
})


export function ListingCardCandidate({ listingData }: { listingData: JobPost }) {

  let formattedDate = new Date(listingData.created_date?.toString()!)
  // let navigate = useNavigate({})
  const deletePost = useMutation({
    mutationFn: async function (id: string) {
      return api.delete(`/job/offer/${id}`)
    },
    onSuccess() {
      // throw redirect({ from: "/home/listings/", to: "/home/listings" })
      throw redirect({ to: "/home/listings" })
    }
  })
  return (
    <div key={listingData.id} className='h-fit border rounded p-2'>
      <p className='text-sm font-bold'>{listingData.title}</p>
      <p className='text-[0.7rem] font-semibold'>{listingData.company?.name}</p>
      <p className='text-[0.6rem]'>Status: <span className='font-semibold'>{listingData.post_status}</span> </p>
      <p className='text-[0.6rem]'>{`Date created: ${formattedDate.toLocaleString().split(', ')[0]}`}</p>
    </div>
  )
}

export function ListingCard({ listingData }: { listingData: JobPost }) {
  let formattedDate = new Date(listingData.created_date?.toString()!)
  // let navigate = useNavigate({})
  const deletePost = useMutation({
    mutationFn: async function (id: string) {
      return api.delete(`/job/offer/${id}`)
    },
    onSuccess() {
      // throw redirect({ from: "/home/listings/", to: "/home/listings" })
      throw redirect({ to: "/home/listings" })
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
        <button onClick={e => deletePost.mutate(listingData.id!)} className='rounded border-2  border-(--secondary-colour) hover:bg-gray-100 transition-colors font-semibold text-sm text-(--secondary-colour) px-4 py-1'>Delete</button>
        <Link to={manageUrl} className='rounded bg-(--secondary-colour) font-semibold text-white text-sm px-4 py-1 hover:bg-(--secondary-colour)/70 hover:cursor-pointer transition-colors'>Manage</Link>
      </div>
    </div>
  )


}
// this component requires a route that retrieves the offers with this structure: {page:number, totalPageCount: number, offers:JobPost[]}
export function ListingsGrid({ jobOffers, accountType }: { jobOffers: JobPost[], accountType: "employer" | "candidate" }) {

  return (
    <div className='bg-white px-5 py-3 gap-2 flex flex-col justify-between grow w-full rounded border-b-3 border-b-(--main-accent)'>
      {accountType == "employer" ?
        <p className='shrink'>{jobOffers.length > 0 ? "Available Listings" : ""}</p>
        :
        <p className='shrink'>{jobOffers.length > 0 ? "Applied positions" : ""}</p>}

      {jobOffers.length > 0 ?
        <div className='grid grid-cols-1 md:grid-cols-2 md:grid-rows-6 lg:grid-cols-4 lg:grid-rows-3 w-full gap-2 grow'>
          {
            accountType == "employer" ?
              jobOffers.map(item => ListingCard({ listingData: item }))
              :
              jobOffers.map(item => ListingCardCandidate({ listingData: item }))
          }
        </div>
        :
        <div className='w-full grow flex items-center justify-center'>
          <p>No job offers available</p>
        </div>
      }
      <div className='shrink'>Page {`${Route.useLoaderData().page + 1} of ${Route.useLoaderData().totalPageCount + 1}`}</div>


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
  const jobOffersRetrieved: JobPost[] = Route.useLoaderData().offers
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
          <ListingsGrid accountType='employer' jobOffers={jobOffersRetrieved} />

        </main>
      </div>

      <footer className='text-xs px-30 py-5'>postings.net</footer>
    </div>)
}
