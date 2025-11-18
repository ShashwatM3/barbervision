import { create } from "zustand";

type AvatarProfile = {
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

type UserData = {
  name?: string
  email?: string
  phone?: string | null
  role?: string
  createdAt?: string
  uid?: string,
  docId?: string,
  preferences?: string[],
  appointments?: string[],
  user_appointments_info?: object,
  barber_appointments_info?: object,
  barberProfile?: boolean,
  barber_profile_name?: string,
  avatars?: AvatarProfile[]
}

type CounterStore = {
  userData: UserData;
  setUserData: (user_data: UserData) => void;
}

export const useCounterStore = create<CounterStore>((set) => ({
  userData: {},
  setUserData: (user_data) => {
    set((state) => ({userData: user_data}))
  }
}))