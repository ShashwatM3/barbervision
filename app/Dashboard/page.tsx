'use client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import React, { useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, query, updateDoc, where } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowRightFromLine, Calendar, CalendarCheck2Icon, Plus, Scissors, Star, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface UserData {
  name?: string
  email?: string
  phone?: string | null
  role?: string
  createdAt?: string
  uid?: string,
  docId?: string,
  preferences?: string[]
}

function Page() {
  const router = useRouter()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [contentType, setContentType] = useState("main");
  const [barbers, setBarbers] = useState<Record<string, any>>({});

  async function addBarberPreference(barber_key: string) {
    toast.info("Loading...");
    if (!userData?.uid) return
    const userRef = doc(db, "users", userData.uid)
    const nextPrefs = Array.isArray(userData.preferences) ? [...userData.preferences] : []
    if (!nextPrefs.includes(barber_key)) {
      nextPrefs.push(barber_key)
      toast.success("Added to your preferences");
    } else {
      toast.info("Already in your preferences");
    }
    await updateDoc(userRef, { preferences: nextPrefs })
    setUserData({ ...userData, preferences: nextPrefs })
  }

  async function getBarbers() {
    const q = query(collection(db, "barbers"));
    let obj: Record<any, any> = {}
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      obj[doc.id] = doc.data();
    });
    setBarbers(obj);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Start with auth data
        const combinedData: UserData = {
          email: currentUser.email || undefined,
          uid: currentUser.uid
        }
        
        // Fetch additional user data from Firestore
        try {
          const userDocRef = doc(db, 'users', currentUser.uid)
          const userDocSnap = await getDoc(userDocRef)
          
          if (userDocSnap.exists()) {
            // Merge Firestore data with auth data
            Object.assign(combinedData, userDocSnap.data() as UserData)
            combinedData.docId = userDocSnap.id
          }
          
          setUserData(combinedData)
        } catch (error) {
          console.error('Error fetching user data:', error)
          // Still set the auth data even if Firestore fetch fails
          setUserData(combinedData)
        }
      } else {
        // User is not logged in, redirect to auth page
        router.push('/Auth')
      }
      setLoading(false)
    })
    getBarbers();
    return () => unsubscribe()
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    )
  }

  if (!userData) {
    return null
  }

  return (
    contentType == "main" ? (
      <div className="min-h-screen">
        <div className='nav flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 border-b border-neutral-700 w-full'>
          <h1 className='flex items-centerg gap-3 scroll-m-20 text-center text-2xl sm:text-3xl font-extrabold tracking-tight text-balance text-amber-300'>
            <Scissors className='h-9 w-9'/>
            BarberVision
          </h1>
          <div className='flex items-center gap-3 sm:gap-6 lg:gap-10 w-full lg:w-auto justify-center lg:justify-end mt-1 lg:mt-0'>
            <h1 onClick={() => setContentType("book appointment")} className='hidden sm:flex items-center gap-3 text-neutral-300 cursor-pointer'><User/>Find barbers</h1>
            <h1 className='flex items-center gap-3 text-neutral-300'><ArrowRightFromLine/>Logout</h1>
          </div>
        </div>
        <div className='px-4 sm:px-6 lg:px-10 py-8'>
          <h1 className='scroll-m-20 text-2xl sm:text-3xl font-semibold tracking-tight mb-4 sm:mb-6'>Welcome back, <span className='text-amber-300'>{userData.name}</span>&nbsp;!</h1>
          <h3 className='font-bold text-neutral-400'>Manage your avatars and appointments</h3>
          <div className='mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6'>
            <div className='p-6 sm:p-8 border-neutral-700 border rounded-lg cursor-pointer hover:border-b-4 hover:border-l-4 transition-all'>
              <h1 className='flex items-center gap-3 scroll-m-20 text-center text-xl font-extrabold tracking-tight text-balance text-amber-300 mb-3'><Plus/>Create new Avatar</h1>
              <h3>Design your perfect hairstyle</h3>
            </div>
            <div onClick={() => setContentType("book appointment")} className='p-6 sm:p-8 border-neutral-700 border rounded-lg cursor-pointer hover:border-b-4 hover:border-l-4 transition-all'>
              <h1 className='flex items-centerg gap-3 scroll-m-20 text-center text-xl font-extrabold tracking-tight text-balance text-amber-300 mb-3'><CalendarCheck2Icon/>Book Appointmnet</h1>
              <h3>Find barbers in your area</h3>
            </div>
          </div>
          <h1 className='mt-8 sm:mt-10 scroll-m-20 text-2xl sm:text-3xl font-semibold tracking-tight text-amber-300 mb-3'>My Avatars</h1>
          <div className='w-full border border-neutral-800 bg-neutral-900 rounded-xl flex items-center justify-center p-6 sm:p-8 md:p-10 flex-col text-center'>
            <h1 className='mb-5 scroll-m-20 text-xl font-semibold tracking-tight'>No avatars yet. Create your first one!</h1>
            <Button size={'sm'}><Plus/> Create Avatar</Button>
          </div>
          <div className='mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <div className='lg:col-span-2'>
              <h1 className='scroll-m-20 text-2xl sm:text-3xl font-semibold tracking-tight text-amber-300 mb-3'>My Appointments</h1>
              <div className='w-full border border-neutral-700 rounded-xl flex items-center justify-center p-6 sm:p-8 md:p-10 flex-col text-center'>
                <h1 className='scroll-m-20 text-xl text-neutral-400 text-sm tracking-tight'>No appointments yet</h1>
              </div>
            </div>
            <div className='lg:col-span-1 bg-neutral-900'>
            <Card>
              <CardHeader>
                <CardTitle className="text-amber-300">Barber Preferences</CardTitle>
                <CardDescription>View barbers you prefer</CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="text-amber-300 hover:text-amber-200 cursor-pointer" variant={'outline'}>View <ArrowRight/></Button>
                  </DialogTrigger>
                  <DialogContent className="h-[80vh] w-full sm:max-w-[90vw] md:max-w-[80vw] lg:max-w-[70vw] p-4 sm:p-6 md:p-10">
                    <DialogHeader>
                      <DialogTitle>Preferred Barbers</DialogTitle>
                      <DialogDescription>
                      </DialogDescription>
                      <br/>
                      <div className='flex items-stretch gap-4 sm:gap-5 flex-wrap'>
                        {Object.keys(barbers).map((key: any, index: any) => (
                          <div key={`${key} barber index ${index}`} className='w-full sm:w-[calc(50%-0.75rem)] lg:w-[30%] border border-neutral-800 rounded-xl hover:border-neutral-700 transition-all'>
                            <div className='p-6 sm:p-8 border-b border-neutral-700'>
                              <h1 className='text-amber-300 scroll-m-20 text-xl font-semibold tracking-tight flex items-center gap-3 mb-4'><User/>{barbers[key].name}</h1>
                              <h3>{barbers[key].location}</h3>
                            </div>
                            <div className='p-6 sm:p-8'>
                              <h3 className='text-sm text-neutral-400'>{barbers[key].description}</h3><br/>
                              <h3 className='font-bold text-amber-300 text-md mb-4'>Specialties</h3>
                              <div className='flex items-center gap-2 sm:gap-3 flex-wrap'>
                                {barbers[key].specialties.map((specialty: string, index: number) => (
                                  <h1 key={`${specialty} ${index} ${key}`} className='px-4 py-2 rounded-xl border border-neutral-700 text-sm'>{specialty}</h1>
                                ))}
                              </div>
                              <br/>
                              <div className='flex items-center justify-center gap-3 w-full'>
                                <Button className='flex-1 bg-amber-300 hover:bg-yellow-400 cursor-pointer'><Calendar/>Book</Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
            </div>
          </div>
        </div>
        {/* <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 max-w-2xl">
          <h2 className="text-2xl font-semibold mb-4">User Details</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</label>
              <p className="text-lg">{userData.email || 'N/A'}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Full Name</label>
              <p className="text-lg">{userData.name || 'N/A'}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</label>
              <p className="text-lg">{userData.phone || 'N/A'}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Role</label>
              <p className="text-lg capitalize">{userData.role || 'N/A'}</p>
            </div>
            
            {userData.createdAt && (
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Member Since</label>
                <p className="text-lg">{new Date(userData.createdAt).toLocaleDateString()}</p>
              </div>
            )}
            
            {userData.uid && (
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">User ID</label>
                <p className="text-sm text-gray-600 dark:text-gray-400 break-all">{userData.uid}</p>
              </div>
            )}
          </div>
        </div> */}
      </div>
    ) : contentType == "book appointment" ? (
      <div className='min-h-screen'>
        <div className='nav flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 border-b border-neutral-700 w-full'>
          <h1 className='flex items-centerg gap-3 scroll-m-20 text-center text-2xl sm:text-3xl font-extrabold tracking-tight text-balance text-amber-300'>
            <Scissors className='h-9 w-9'/>
            BarberVision
          </h1>
          <div className='flex items-center gap-3 sm:gap-6 lg:gap-10 w-full lg:w-auto justify-center lg:justify-end mt-1 lg:mt-0'>
            <h1 onClick={() => setContentType("book appointment")} className='hidden sm:flex items-center gap-3 text-neutral-300 cursor-pointer'><User/>Find barbers</h1>
            <h1 className='flex items-center gap-3 text-neutral-300'><ArrowRightFromLine/>Logout</h1>
          </div>
        </div>
        <div className='px-4 sm:px-6 lg:px-10 py-8'>
          <div className='flex items-center justify-between gap-3 flex-wrap'>
            <h1 className='scroll-m-20 text-2xl sm:text-3xl font-extrabold tracking-tight text-balance mb-2 sm:mb-4'>Find Your Barber</h1>
            <h3 onClick={() => setContentType("main")} className='flex items-center gap-2 sm:gap-3 text-sm sm:text-md text-neutral-400 hover:cursor-pointer hover:text-white transition-all'><ArrowLeft/>Back to Dashboard</h3>
          </div>
          <h3 className='text-neutral-300'>Browse barbers in your area and book appointments</h3>
          <div className='mt-6 sm:mt-8 flex items-stretch gap-4 sm:gap-5 flex-wrap'>
            {Object.keys(barbers).map((key: any, index: any) => (
              <div key={`${key} barber index ${index}`} className='w-full sm:w-[calc(50%-0.75rem)] lg:w-[30%] border border-neutral-800 rounded-xl hover:border-neutral-700 transition-all'>
                <div className='p-6 sm:p-8 border-b border-neutral-700'>
                  <h1 className='text-amber-300 scroll-m-20 text-xl font-semibold tracking-tight flex items-center gap-3 mb-4'><User/>{barbers[key].name}</h1>
                  <h3>{barbers[key].location}</h3>
                </div>
                <div className='p-6 sm:p-8'>
                  <h3 className='text-sm text-neutral-400'>{barbers[key].description}</h3><br/>
                  <h3 className='font-bold text-amber-300 text-md mb-4'>Specialties</h3>
                  <div className='flex items-center gap-2 sm:gap-3 flex-wrap'>
                    {barbers[key].specialties.map((specialty: string, index: number) => (
                      <h1 key={`${specialty} ${index} ${key}`} className='px-4 py-2 rounded-xl border border-neutral-700 text-sm'>{specialty}</h1>
                    ))}
                  </div>
                  <br/>
                  <div className='flex items-center justify-center gap-3 w-full'>
                    <Button className='flex-1 bg-amber-300 hover:bg-yellow-400 cursor-pointer'><Calendar/>Book</Button>
                    <Button onClick={() => addBarberPreference(key)} className='flex-1 border border-neutral-700 text-amber-300 bg-transparent hover:bg-neutral-900 cursor-pointer'><Star/>Prefer</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ) : null
  )
}

export default Page