'use client'
import { Calendar } from "@/components/ui/calendar"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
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
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowRightFromLine, CalendarCheck2Icon, CalendarIcon, Check, CheckIcon, Plus, Scissors, Send, SendHorizonalIcon, Star, Trash2, User, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useCounterStore } from "../store"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type AppointmentStatus = 'pending' | 'confirmed' | 'canceled'

interface AppointmentInfo {
  barber?: string
  user?: string
  date?: string
  additional_info?: string
  confirmed?: boolean
  status?: AppointmentStatus
  avatar?: AvatarProfile
}

interface AvatarProfile {
  id: string
  name: string
  baseFeatures: string
  skinTone: string
  extraFeatures: string
  hairStyle: string
  hairLength: number
  hairTexture: string
  hairColor: string
  facialHair: string
}

interface UserData {
  name?: string
  email?: string
  phone?: string | null
  role?: string
  createdAt?: string
  uid?: string,
  docId?: string,
  preferences?: string[],
  appointments?: string[],
  user_appointments_info?: Record<string, AppointmentInfo>,
  barber_appointments_info?: Record<string, AppointmentInfo>,
  barberProfile?: boolean,
  barber_profile_name?: string,
  avatars?: AvatarProfile[]
}

function Page() {
  const router = useRouter()
  // const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [contentType, setContentType] = useState("main");
  const [barbers, setBarbers] = useState<Record<string, any>>({});

  const userData = useCounterStore((state) => state.userData)
  const setUserData = useCounterStore((state) => state.setUserData);
  const [date, setDate] = React.useState<Date | undefined>(new Date())

  const [additionalInfo, setAdditionalInfo] = useState("");
  const [barberProfileDialogOpen, setBarberProfileDialogOpen] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<string>("");
  const [appointmentFilter, setAppointmentFilter] = useState<AppointmentStatus | "all">("all");
  const [barberAppointmentFilter, setBarberAppointmentFilter] = useState<AppointmentStatus | "all">("all");

  // ----------------------------------
  // avatar creation state
  // ----------------------------------
  const [avatarName, setAvatarName] = useState("");
  const [baseFeatures, setBaseFeatures] = useState("");
  const [skinTone, setSkinTone] = useState("");
  const [extraFeatures, setExtraFeatures] = useState("");
  const [hairStyle, setHairStyle] = useState("");
  const [hairLength, setHairLength] = useState(50);
  const [hairTexture, setHairTexture] = useState("");
  const [hairColor, setHairColor] = useState("#a16207");
  const [facialHair, setFacialHair] = useState("");

  const skinToneOptions = ["Porcelain", "Fair", "Medium", "Olive", "Deep", "Ebony"];
  const hairStyleOptions = ["Buzz Cut", "Fade", "Pompadour", "Braids", "Afro", "Twists", "Undercut"];
  const hairTextureOptions = ["Straight", "Wavy", "Curly", "Coily", "Kinky"];
  const facialHairOptions = ["Clean Shaven", "Stubble", "Mustache", "Goatee", "Full Beard"];

  // ----------------------------------
  // creation of barber profile
  // ----------------------------------
  const [businessName, setBusinessName] = useState("");
  const [location, setLocation] = useState("");
  const [specialties, setspecialties] = useState("");
  const [bio, setBio] = useState("");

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

  async function userBook(barber_key: any) {
    try {
      const avatarsList: AvatarProfile[] = Array.isArray(userData.avatars) ? userData.avatars : []
      const selectedAvatarData = selectedAvatar ? avatarsList.find(av => av.id === selectedAvatar) : undefined

      const appointment_obj: any = {
        barber: barber_key,
        user: userData.uid,
        date: date?.toDateString(),
        additional_info: additionalInfo,
        confirmed: false,
        status: 'pending' as AppointmentStatus
      }

      if (selectedAvatarData) {
        appointment_obj.avatar = selectedAvatarData
      }

      const appointment_id = `${userData.name} and ${barber_key} at ${date?.toDateString()}`

      await setDoc(doc(db, "appointments", appointment_id), appointment_obj);

      toast.success(`Successfully requested ${barbers[barber_key]}`);
      setDate(new Date());
      setAdditionalInfo("")
      setSelectedAvatar("")
      window.location.reload();
    } catch(err) {
      toast.error("Couldn't request!");
      console.log("Error: ", err);
    }
  }

  const deriveAppointmentStatus = (appointment?: AppointmentInfo): AppointmentStatus => {
    if (!appointment) return 'pending'
    if (appointment.status === 'canceled') return 'canceled'
    if (appointment.status === 'confirmed') return 'confirmed'
    if (appointment.confirmed) return 'confirmed'
    return 'pending'
  }

  const handleAvatarSave = async () => {
    if (!avatarName.trim()) {
      toast.error("Please give your avatar a name.")
      return
    }

    if (!skinTone || !hairStyle || !hairTexture) {
      toast.info("Select the required styling options to continue.")
      return
    }

    if (!userData?.uid) {
      toast.error("Unable to save avatar. Please re-login.")
      return
    }

    const newAvatar: AvatarProfile = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      name: avatarName.trim(),
      baseFeatures,
      skinTone,
      extraFeatures,
      hairStyle,
      hairLength,
      hairTexture,
      hairColor,
      facialHair,
    }

    const nextAvatars = Array.isArray(userData.avatars) ? [...userData.avatars, newAvatar] : [newAvatar]

    try {
      setSavingAvatar(true)
      const userRef = doc(db, "users", userData.uid)
      await updateDoc(userRef, { avatars: nextAvatars })
      setUserData({ ...userData, avatars: nextAvatars })
      toast.success(`${newAvatar.name} saved!`)
      setAvatarName("")
      setBaseFeatures("")
      setSkinTone("")
      setExtraFeatures("")
      setHairStyle("")
      setHairLength(50)
      setHairTexture("")
      setHairColor("#a16207")
      setFacialHair("")
      setContentType("main")
    } catch (err) {
      console.error("Failed to save avatar", err)
      toast.error("Couldn't save avatar. Please try again.")
    } finally {
      setSavingAvatar(false)
    }
  }

  const formatStatusLabel = (status: AppointmentStatus) => {
    if (status === 'canceled') return 'CANCELED'
    if (status === 'confirmed') return 'Confirmed'
    return 'Pending'
  }

  async function handleBarberAppointmentDecision(appointmentId: string, action: 'confirm' | 'decline') {
    if (!appointmentId) return

    try {
      const appointmentRef = doc(db, "appointments", appointmentId)

      if (action === 'confirm') {
        await updateDoc(appointmentRef, { confirmed: true, status: 'confirmed' })
        toast.success("Appointment confirmed")
      } else {
        await deleteDoc(appointmentRef)
        toast.success("Appointment declined")
      }

      window.location.reload()
    } catch (err) {
      console.error(`Failed to ${action} appointment`, err)
      toast.error(`Couldn't ${action === 'confirm' ? 'confirm' : 'decline'} appointment`)
    }
  }

  async function handleUserAppointmentCancel(appointmentId: string) {
    if (!appointmentId) return

    try {
      const appointmentRef = doc(db, "appointments", appointmentId)
      await updateDoc(appointmentRef, { status: 'canceled', confirmed: false })
      toast.success("Appointment canceled")
      window.location.reload()
    } catch (err) {
      console.error('Failed to cancel appointment', err)
      toast.error("Couldn't cancel appointment")
    }
  }
  
  function sanitizeForFirebaseId(input: string): string {
    return (
      input
        // Remove or replace invalid Firebase characters
        .replace(/[.#$[\]/]/g, '_')
        // Trim whitespace
        .trim()
        // Collapse multiple underscores into one
        .replace(/_+/g, '_')
        // Remove leading/trailing underscores
        .replace(/^_+|_+$/g, '')
        // Limit length (Firestore doc IDs can be up to 1500 bytes)
        .slice(0, 1500)
    );
  }

  async function createBarberProfile() {
    if (!userData?.uid) {
      toast.error("Unable to create profile. Please re-login.")
      return
    }

    if (businessName.length>0 && location.length>0 && specialties.length>0) {
      try {
        const barber_obj = {
          description: bio,
          location: location,
          name: businessName,
          specialties: specialties.split(",")
        }
  
        await setDoc(doc(db, "barbers", sanitizeForFirebaseId(businessName)), barber_obj);
        await updateDoc(doc(db, "users", userData.uid), {
          barberProfile: true,
          barber_profile_name: sanitizeForFirebaseId(businessName)
        })
        toast.success("Barber profile created successfully!")
        window.location.reload();
      } catch(err) {
        toast.error("Failed to create Barber Profile!")
        console.log("Error: ", err)
      }
    } else {
      toast.info("You must fill out all the required fields!")
    }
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
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            // Merge Firestore data with auth data
            Object.assign(combinedData, userDocSnap.data() as UserData)
            combinedData.docId = userDocSnap.id
          }

          const appointmentsRef = collection(db, "appointments");
          const q = query(appointmentsRef, where("user", "==", combinedData.uid));
          const snapshot = await getDocs(q);

          const appointmentsUser: any = {};
          snapshot.forEach(doc => {
            appointmentsUser[doc.id] = doc.data();
          });
          combinedData["user_appointments_info"] = appointmentsUser

          if (combinedData && combinedData.barberProfile) {
            const q2 = query(appointmentsRef, where("barber", "==", combinedData.barber_profile_name));
            const snapshot2 = await getDocs(q2);
  
            const appointmentsBarber: any = {};
            snapshot2.forEach(doc => {
              appointmentsBarber[doc.id] = doc.data();
            });
            combinedData["barber_appointments_info"] = appointmentsBarber
          }

          if (!(combinedData.barberProfile)) {
            setBarberProfileDialogOpen(true);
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

  const userAppointments = (userData.user_appointments_info ?? {}) as Record<string, AppointmentInfo>
  const barberAppointments = (userData.barber_appointments_info ?? {}) as Record<string, AppointmentInfo>
  const avatarsList: AvatarProfile[] = Array.isArray(userData.avatars) ? userData.avatars : []
  const todayString = new Date().toDateString()
  const todaysAppointments = Object.entries(barberAppointments).filter(([, appointment]) => {
    if (!appointment?.date) return false
    const appointmentDate = new Date(appointment.date).toDateString()
    const appointmentStatus = deriveAppointmentStatus(appointment)
    return appointmentDate === todayString && appointmentStatus !== 'canceled'
  })

  return (
    userData.role=="client" ? (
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
              <div
                onClick={() => setContentType("create avatar")}
                className='p-6 sm:p-8 border-neutral-700 border rounded-lg cursor-pointer hover:border-b-4 hover:border-l-4 transition-all'
              >
                <h1 className='flex items-center gap-3 scroll-m-20 text-center text-xl font-extrabold tracking-tight text-balance text-amber-300 mb-3'><Plus/>Create new Avatar</h1>
                <h3>Design your perfect hairstyle</h3>
              </div>
              <div onClick={() => setContentType("book appointment")} className='p-6 sm:p-8 border-neutral-700 border rounded-lg cursor-pointer hover:border-b-4 hover:border-l-4 transition-all'>
                <h1 className='flex items-centerg gap-3 scroll-m-20 text-center text-xl font-extrabold tracking-tight text-balance text-amber-300 mb-3'><CalendarCheck2Icon/>Book Appointmnet</h1>
                <h3>Find barbers in your area</h3>
              </div>
            </div>
            <h1 className='mt-8 sm:mt-10 scroll-m-20 text-2xl sm:text-3xl font-semibold tracking-tight text-amber-300 mb-3'>My Avatars</h1>
            {avatarsList.length > 0 ? (
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {avatarsList.map((avatar) => (
                  <Card key={avatar.id} className='border border-neutral-800 bg-neutral-950'>
                    <CardHeader>
                      <CardTitle className='text-lg text-amber-300'>{avatar.name}</CardTitle>
                      <CardDescription className='text-neutral-400'>Hair style: {avatar.hairStyle || 'Not set'}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant={'outline'} className='w-full'>View Details</Button>
                        </DialogTrigger>
                        <DialogContent className='max-h-[80vh] overflow-y-auto'>
                          <DialogHeader>
                            <DialogTitle>{avatar.name}</DialogTitle>
                            <DialogDescription>Saved avatar profile</DialogDescription>
                          </DialogHeader>
                          <div className='space-y-4 text-sm text-neutral-200'>
                            <div>
                              <p className='text-neutral-400 text-xs uppercase mb-1'>Base Features</p>
                              <p>{avatar.baseFeatures || 'Not provided'}</p>
                            </div>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                              <div>
                                <p className='text-neutral-400 text-xs uppercase mb-1'>Skin Tone</p>
                                <p>{avatar.skinTone || 'Not provided'}</p>
                              </div>
                              <div>
                                <p className='text-neutral-400 text-xs uppercase mb-1'>Additional Features</p>
                                <p>{avatar.extraFeatures || 'None'}</p>
                              </div>
                              <div>
                                <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Style</p>
                                <p>{avatar.hairStyle || 'Not provided'}</p>
                              </div>
                              <div>
                                <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Texture</p>
                                <p>{avatar.hairTexture || 'Not provided'}</p>
                              </div>
                              <div>
                                <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Length</p>
                                <p>{avatar.hairLength}%</p>
                              </div>
                              <div>
                                <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Color</p>
                                <div className='flex items-center gap-2'>
                                  <span className='w-4 h-4 rounded-full border border-neutral-700' style={{ backgroundColor: avatar.hairColor }} />
                                  <p>{avatar.hairColor}</p>
                                </div>
                              </div>
                              <div>
                                <p className='text-neutral-400 text-xs uppercase mb-1'>Facial Hair</p>
                                <p>{avatar.facialHair || 'None'}</p>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className='w-full border border-neutral-800 bg-neutral-900 rounded-xl flex items-center justify-center p-6 sm:p-8 md:p-10 flex-col text-center'>
                <h1 className='mb-5 scroll-m-20 text-xl font-semibold tracking-tight'>No avatars yet. Create your first one!</h1>
                <Button size={'sm'} onClick={() => setContentType("create avatar")}><Plus/> Create Avatar</Button>
              </div>
            )}
            <div className='mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6'>
              <div className='lg:col-span-2'>
                <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
                  <h1 className='scroll-m-20 text-2xl sm:text-3xl font-semibold tracking-tight text-amber-300'>My Appointments</h1>
                  <Select value={appointmentFilter} onValueChange={(value) => setAppointmentFilter(value as AppointmentStatus | "all")}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="canceled">Canceled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {Object.keys(userAppointments).length > 0 ? (
                  <div className="w-full border border-neutral-700 rounded-xl flex items-start gap-4 p-3 sm:p-3 md:p-5 flex-wrap">
                    {Object.entries(userAppointments)
                      .filter(([, appointment_value]) => {
                        if (appointmentFilter === "all") return true
                        return deriveAppointmentStatus(appointment_value) === appointmentFilter
                      })
                      .map(([appointment_key, appointment_value]) => {
                      const barberDetails = appointment_value.barber ? barbers[appointment_value.barber] : null
                      const appointmentStatus = deriveAppointmentStatus(appointment_value)
                      const isCanceled = appointmentStatus === 'canceled'
                      return (
                      <div key={appointment_key} className='rounded-xl border border-neutral-500 bg-neutral-950 p-6 min-w-[280px] flex-1 flex items-start justify-center gap-3 flex-col'>
                        <h1 className="text-md font-bold mb-4">{appointment_value.date}</h1>
                        <h3>Barber: <span className="font-bold text-yellow-500">{barberDetails?.name ?? "Unknown Barber"}</span></h3>
                        {appointment_value.additional_info && (
                          <h3>Additional Info: <span className="font-bold text-neutral-400">{appointment_value.additional_info}</span></h3>
                        )}
                        {appointment_value.avatar && (
                          <div className="w-full mt-2 p-3 border border-neutral-700 rounded-lg bg-neutral-900">
                            <h4 className="text-sm font-semibold text-amber-300 mb-2">Avatar: {appointment_value.avatar.name}</h4>
                            <div className="text-xs text-neutral-400 space-y-1">
                              <p>Style: {appointment_value.avatar.hairStyle}</p>
                              <p>Length: {appointment_value.avatar.hairLength}%</p>
                              <p>Texture: {appointment_value.avatar.hairTexture}</p>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="link" className="text-xs p-0 h-auto text-amber-300">View full details</Button>
                                </DialogTrigger>
                                <DialogContent className="max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>{appointment_value.avatar.name}</DialogTitle>
                                    <DialogDescription>Avatar details for this appointment</DialogDescription>
                                  </DialogHeader>
                                  <div className='space-y-4 text-sm text-neutral-200'>
                                    {appointment_value.avatar.baseFeatures && (
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Base Features</p>
                                        <p>{appointment_value.avatar.baseFeatures}</p>
                                      </div>
                                    )}
                                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Skin Tone</p>
                                        <p>{appointment_value.avatar.skinTone || 'Not provided'}</p>
                                      </div>
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Additional Features</p>
                                        <p>{appointment_value.avatar.extraFeatures || 'None'}</p>
                                      </div>
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Style</p>
                                        <p>{appointment_value.avatar.hairStyle || 'Not provided'}</p>
                                      </div>
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Texture</p>
                                        <p>{appointment_value.avatar.hairTexture || 'Not provided'}</p>
                                      </div>
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Length</p>
                                        <p>{appointment_value.avatar.hairLength}%</p>
                                      </div>
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Color</p>
                                        <div className='flex items-center gap-2'>
                                          <span className='w-4 h-4 rounded-full border border-neutral-700' style={{ backgroundColor: appointment_value.avatar.hairColor }} />
                                          <p>{appointment_value.avatar.hairColor}</p>
                                        </div>
                                      </div>
                                      <div>
                                        <p className='text-neutral-400 text-xs uppercase mb-1'>Facial Hair</p>
                                        <p>{appointment_value.avatar.facialHair || 'None'}</p>
                                      </div>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </div>
                        )}
                        <br/>
                        <div className="flex items-center justify-between w-full">
                          {appointmentStatus === 'confirmed' ? (
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 rounded-full wavering bg-green-300"></div>
                              <h1>Confirmed</h1>
                            </div>
                          ) : appointmentStatus === 'canceled' ? (
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 rounded-full wavering bg-red-500"></div>
                              <h1 className="text-red-400 text-sm font-bold uppercase">{formatStatusLabel(appointmentStatus)}</h1>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 rounded-full wavering bg-orange-500"></div>
                              <h1 className="text-orange-400 text-sm">Pending approval</h1>
                            </div>
                          )}
                          <Button
                            variant={'destructive'}
                            disabled={isCanceled}
                            onClick={() => handleUserAppointmentCancel(appointment_key)}
                          >
                            <Trash2/>
                          </Button>
                        </div>
                      </div>
                    )})}
                  </div>
                ) : (
                  <div className="w-full border border-neutral-700 rounded-xl flex items-center justify-center p-6 sm:p-8 md:p-10">
                    <h1 className='scroll-m-20 text-xl font-semibold tracking-tight text-center text-neutral-400'>Make your first appointment today!</h1>
                  </div>
                )}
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
                            userData.preferences?.includes(key) && (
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
                                    <Button onClick={() => userBook(key)} className='flex-1 bg-amber-300 hover:bg-yellow-400 cursor-pointer'><CalendarIcon/>Book</Button>
                                  </div>
                                </div>
                              </div>
                            )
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
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button className='flex-1 bg-amber-300 hover:bg-yellow-400 cursor-pointer'><CalendarIcon/>Book</Button>
                        </SheetTrigger>
                        <SheetContent className="p-5 overflow-scroll">
                          <SheetHeader>
                            <SheetTitle className="mb-4">Book appointment with <span className="text-yellow-500">{barbers[key].name}</span></SheetTitle>
                            <SheetDescription>
                              Choose a date from the below calendar
                            </SheetDescription>
                            <br/>
                            <Calendar
                              mode="single"
                              selected={date}
                              onSelect={setDate}
                              className="rounded-lg border w-full mb-4"
                            />
                            <h1 className="font-bold text-center mb-6">Date Selected: <span className="text-yellow-500">{date?.toDateString()}</span></h1>
                            <div className="mb-4">
                              <label className="text-sm text-neutral-300 mb-2 block">Select an avatar to send to your barber</label>
                              {avatarsList.length > 0 ? (
                                <Select value={selectedAvatar} onValueChange={setSelectedAvatar}>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Choose an avatar" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {avatarsList.map((avatar) => (
                                      <SelectItem key={avatar.id} value={avatar.id}>{avatar.name}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <div className="border border-neutral-700 rounded-lg p-4 text-center">
                                  <p className="text-sm text-neutral-400 mb-2">Create your first one!</p>
                                  <Button size="sm" variant="outline" onClick={() => setContentType("create avatar")}>
                                    <Plus className="mr-2 h-4 w-4"/> Create Avatar
                                  </Button>
                                </div>
                              )}
                            </div>
                            <h1 className="mb-3 text-neutral-300 mb-2">Any additional info for barber to know?</h1>
                            <Textarea className="mb-5" value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)}/>
                            <Button onClick={() => userBook(key)} className="py-5">Send Request <Send/></Button>
                          </SheetHeader>
                        </SheetContent>
                      </Sheet>
                      <Button onClick={() => addBarberPreference(key)} className='flex-1 border border-neutral-700 text-amber-300 bg-transparent hover:bg-neutral-900 cursor-pointer'><Star/>Prefer</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : contentType == "create avatar" ? (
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
          <div className='px-4 sm:px-6 lg:px-10 py-8 max-w-5xl mx-auto'>
            <div className='flex items-center justify-between gap-3 flex-wrap'>
              <div>
                <h1 className='scroll-m-20 text-2xl sm:text-3xl font-extrabold tracking-tight text-balance mb-2 sm:mb-4'>Create Avatar</h1>
                <p className='text-neutral-300 max-w-2xl'>Design your desired hairstyle and look. This avatar will be sent to your barber so they can create the exact style you want.</p>
              </div>
              <Button variant={'ghost'} className='text-neutral-300' onClick={() => setContentType("main")}><ArrowLeft className='mr-2'/>Back to Dashboard</Button>
            </div>

            <div className='mt-8 grid gap-6'>
              <div className='border border-neutral-800 rounded-2xl p-6 bg-neutral-950/70'>
                <h2 className='text-amber-300 text-xl font-semibold mb-4'>1. Name your avatar</h2>
                <Input
                  value={avatarName}
                  onChange={(e) => setAvatarName(e.target.value)}
                  placeholder='e.g. Business Casual Fade'
                />
              </div>

              <div className='border border-neutral-800 rounded-2xl p-6 bg-neutral-950/70'>
                <h2 className='text-amber-300 text-xl font-semibold mb-4'>2. Physical features</h2>
                <p className='text-sm text-neutral-400 mb-4'>Describe the physical features for the desired look you want your barber to create</p>
                <div className='grid gap-4'>
                  <div>
                    <label className='text-sm text-neutral-400 mb-2 block'>Base features for the desired look</label>
                    <Textarea
                      value={baseFeatures}
                      onChange={(e) => setBaseFeatures(e.target.value)}
                      placeholder='Face shape, jawline, key traits for the look you want...'
                      rows={4}
                    />
                  </div>
                  <div className='grid sm:grid-cols-2 gap-4'>
                    <div>
                      <label className='text-sm text-neutral-400 mb-2 block'>Skin Tone</label>
                      <Select value={skinTone} onValueChange={setSkinTone}>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select skin tone'/>
                        </SelectTrigger>
                        <SelectContent>
                          {skinToneOptions.map((tone) => (
                            <SelectItem key={tone} value={tone}>{tone}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className='text-sm text-neutral-400 mb-2 block'>Additional features (optional)</label>
                      <Input
                        value={extraFeatures}
                        onChange={(e) => setExtraFeatures(e.target.value)}
                        placeholder='Freckles, piercings, accessories...'
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className='border border-neutral-800 rounded-2xl p-6 bg-neutral-950/70'>
                <h2 className='text-amber-300 text-xl font-semibold mb-4'>3. Hair styling</h2>
                <div className='grid gap-4'>
                  <div className='grid sm:grid-cols-2 gap-4'>
                    <div>
                      <label className='text-sm text-neutral-400 mb-2 block'>Hair Style</label>
                      <Select value={hairStyle} onValueChange={setHairStyle}>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select hair style'/>
                        </SelectTrigger>
                        <SelectContent>
                          {hairStyleOptions.map((style) => (
                            <SelectItem key={style} value={style}>{style}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className='text-sm text-neutral-400 mb-2 block'>Hair Texture</label>
                      <Select value={hairTexture} onValueChange={setHairTexture}>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select texture'/>
                        </SelectTrigger>
                        <SelectContent>
                          {hairTextureOptions.map((texture) => (
                            <SelectItem key={texture} value={texture}>{texture}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <label className='text-sm text-neutral-400 mb-2 block'>Hair Length</label>
                    <div className='flex flex-col gap-3'>
                      <input
                        type='range'
                        min={0}
                        max={100}
                        value={hairLength}
                        onChange={(e) => setHairLength(Number(e.target.value))}
                        className='w-full accent-amber-300 cursor-pointer'
                      />
                      <div className='text-sm text-neutral-300 font-semibold'>{hairLength}%</div>
                    </div>
                  </div>
                  <div className='grid sm:grid-cols-2 gap-4'>
                    <div>
                      <label className='text-sm text-neutral-400 mb-2 block'>Hair Color</label>
                      <div className='flex items-center gap-4'>
                        <input
                          type='color'
                          value={hairColor}
                          onChange={(e) => setHairColor(e.target.value)}
                          className='w-14 h-14 border border-neutral-700 rounded-full bg-transparent p-1 cursor-pointer'
                        />
                        <div className='text-sm text-neutral-300 font-mono'>{hairColor}</div>
                      </div>
                    </div>
                    <div>
                      <label className='text-sm text-neutral-400 mb-2 block'>Facial Hair</label>
                      <Select value={facialHair} onValueChange={setFacialHair}>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select facial hair'/>
                        </SelectTrigger>
                        <SelectContent>
                          {facialHairOptions.map((option) => (
                            <SelectItem key={option} value={option}>{option}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              <div className='flex flex-wrap items-center justify-between gap-4'>
                <div className='text-sm text-neutral-400'>
                  Save this avatar to revisit or share with your barber.
                </div>
                <Button className='bg-amber-300 text-black hover:bg-amber-200' onClick={handleAvatarSave} disabled={savingAvatar}>
                  {savingAvatar ? "Saving..." : "Save Avatar"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null
    ) : (
      <div className="min-h-screen overflow-scroll">
        {/* Nav */}
        <div className='nav flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 border-b border-neutral-700 w-full'>
          <h1 className='flex items-centerg gap-3 scroll-m-20 text-center text-2xl sm:text-3xl font-extrabold tracking-tight text-balance text-amber-300'>
            <Scissors className='h-9 w-9'/>
            BarberVision
          </h1>
          <div className='flex items-center gap-3 sm:gap-6 lg:gap-10 w-full lg:w-auto justify-center lg:justify-end mt-1 lg:mt-0'>
            <h1 className='flex items-center gap-3 text-neutral-300'><ArrowRightFromLine/>Logout</h1>
          </div>
        </div>

        {/* Welcome + Appointments */}
        <div className='px-4 sm:px-6 lg:px-10 py-8'>
          <h1 className='scroll-m-20 text-2xl sm:text-3xl font-semibold tracking-tight mb-4 sm:mb-6'>Welcome back, <span className='text-amber-300'>{userData.name}</span>&nbsp;!</h1>
          <div className="flex items-start justify-center w-full">
            <div className="w-full">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
                <h3 className='font-bold text-neutral-400'>View and confirm your appointments</h3>
                <Select value={barberAppointmentFilter} onValueChange={(value) => setBarberAppointmentFilter(value as AppointmentStatus | "all")}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="canceled">Canceled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <br/>
              <div className="w-full min-h-[20vh] flex items-start flex-1 flex-wrap gap-4">
                {Object.keys(barberAppointments).length > 0 ? (
                  Object.entries(barberAppointments)
                    .filter(([, appointment]) => {
                      if (barberAppointmentFilter === "all") return true
                      return deriveAppointmentStatus(appointment) === barberAppointmentFilter
                    })
                    .map(([appointment_key, appointment]) => {
                    const appointmentStatus = deriveAppointmentStatus(appointment)
                    const isCanceled = appointmentStatus === 'canceled'
                    return (
                    <div key={appointment_key} className="min-w-[300px] flex-1 p-4 border border-neutral-800 rounded-lg bg-neutral-950">
                      <h1 className="text-md font-bold mb-4">{appointment?.date}</h1>
                      {appointment?.additional_info && (
                        <h3 className="mb-2">Info: <span className="font-bold text-yellow-500">{appointment.additional_info}</span></h3>
                      )}
                      {appointment?.avatar && (
                        <div className="w-full mt-2 mb-3 p-3 border border-neutral-700 rounded-lg bg-neutral-900">
                          <h4 className="text-sm font-semibold text-amber-300 mb-2">Client Avatar: {appointment.avatar.name}</h4>
                          <div className="text-xs text-neutral-400 space-y-1">
                            <p>Style: {appointment.avatar.hairStyle}</p>
                            <p>Length: {appointment.avatar.hairLength}%</p>
                            <p>Texture: {appointment.avatar.hairTexture}</p>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="link" className="text-xs p-0 h-auto text-amber-300">View full details</Button>
                              </DialogTrigger>
                              <DialogContent className="max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>{appointment.avatar.name}</DialogTitle>
                                  <DialogDescription>Client's desired look for this appointment</DialogDescription>
                                </DialogHeader>
                                <div className='space-y-4 text-sm text-neutral-200'>
                                  {appointment.avatar.baseFeatures && (
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Base Features</p>
                                      <p>{appointment.avatar.baseFeatures}</p>
                                    </div>
                                  )}
                                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Skin Tone</p>
                                      <p>{appointment.avatar.skinTone || 'Not provided'}</p>
                                    </div>
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Additional Features</p>
                                      <p>{appointment.avatar.extraFeatures || 'None'}</p>
                                    </div>
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Style</p>
                                      <p>{appointment.avatar.hairStyle || 'Not provided'}</p>
                                    </div>
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Texture</p>
                                      <p>{appointment.avatar.hairTexture || 'Not provided'}</p>
                                    </div>
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Length</p>
                                      <p>{appointment.avatar.hairLength}%</p>
                                    </div>
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Hair Color</p>
                                      <div className='flex items-center gap-2'>
                                        <span className='w-4 h-4 rounded-full border border-neutral-700' style={{ backgroundColor: appointment.avatar.hairColor }} />
                                        <p>{appointment.avatar.hairColor}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <p className='text-neutral-400 text-xs uppercase mb-1'>Facial Hair</p>
                                      <p>{appointment.avatar.facialHair || 'None'}</p>
                                    </div>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      )}
                      <br/>
                      <div className="flex items-center justify-between w-full">
                        {appointmentStatus === 'confirmed' ? (
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 rounded-full wavering bg-green-300"></div>
                            <h1>Confirmed</h1>
                          </div>
                        ) : appointmentStatus === 'canceled' ? (
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 rounded-full wavering bg-red-500"></div>
                            <h1 className="text-red-400 text-sm font-bold uppercase">{formatStatusLabel(appointmentStatus)}</h1>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 rounded-full wavering bg-orange-500"></div>
                            <h1 className="text-orange-400 text-sm">Requires approval</h1>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Button
                            className="bg-green-500 text-white"
                            disabled={appointmentStatus !== 'pending'}
                            onClick={() => handleBarberAppointmentDecision(appointment_key, 'confirm')}
                          >
                            <CheckIcon className=""/>
                          </Button>
                          <Button
                            variant={'destructive'}
                            disabled={isCanceled}
                            onClick={() => handleBarberAppointmentDecision(appointment_key, 'decline')}
                          >
                            <X/>
                          </Button>
                        </div>
                      </div>
                    </div>
                    )})
                ):(
                  <h1 className="text-slate-300">No appointments yet</h1>
                )}
              </div>
            </div>
            <div className="w-full pl-5">
              <h1 className="text-3xl font-bold">Today</h1>
              {todaysAppointments.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {todaysAppointments.map(([appointmentId, appointment]) => (
                    <div key={appointmentId} className="border border-neutral-800 rounded-lg p-4 bg-neutral-950">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-lg font-semibold text-amber-300">{appointment.date}</h2>
                          <p className="text-sm text-neutral-400">Client ID: {appointment.user ?? 'Unknown client'}</p>
                        </div>
                        <span className="text-sm text-neutral-400 uppercase">
                          {formatStatusLabel(deriveAppointmentStatus(appointment))}
                        </span>
                      </div>
                      {appointment.additional_info && (
                        <p className="text-sm text-neutral-300 mt-2">Note: {appointment.additional_info}</p>
                      )}
                      {appointment.avatar && (
                        <div className="mt-3 p-2 border border-neutral-700 rounded-lg bg-neutral-900">
                          <p className="text-xs font-semibold text-amber-300 mb-1">Avatar: {appointment.avatar.name}</p>
                          <p className="text-xs text-neutral-400">Style: {appointment.avatar.hairStyle} • {appointment.avatar.hairLength}% length</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-400 mt-2">You're all caught up for today.</p>
              )}
              <br/>
            </div>
          </div>
        </div>

        {/* Barber Profile Dialog */}
        <Dialog open={barberProfileDialogOpen}>
          <DialogTrigger className="hidden">Open</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="mb-2">Create your <span className="text-yellow-500">Barber Profile</span></DialogTitle>
              <DialogDescription className="mb-5">
              Set up your business profile to start receiving appointments
              </DialogDescription>
              <h1 className="font-bold">Business / Barber Name</h1>
              <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="mb-3" placeholder="Your Barbershop Name / Barber Name"/>
              <h1 className="font-bold">Location</h1>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} className="mb-3" placeholder="City, State"/>
              <h1 className="font-bold">Specialites (Comma-separated)</h1>
              <Input value={specialties} onChange={(e) => setspecialties(e.target.value)} className="mb-3" placeholder="Fades, Beard Trim, Color"/>
              <h1 className="font-bold">Bio (optional)</h1>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} className="mb-3" placeholder="Tell Clients about Yourself"/>
              <Button onClick={createBarberProfile} variant={'secondary'} className="">Create profile <ArrowRight/></Button>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    )
  )
}

export default Page