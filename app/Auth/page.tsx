'use client'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input';
import { ArrowRight, Scissors } from 'lucide-react';
import React, { useState } from 'react'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { useRouter } from "next/navigation";
import { doc, setDoc } from "firebase/firestore";
import { useCounterStore } from "../store";

function page() {
  const router = useRouter();
  const [authState, setAuthState] = useState("login");
  const [role, setRole] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [nameError, setNameError] = useState("")
  const [roleError, setRoleError] = useState("")
  const [loading, setLoading] = useState(false);

  const setUserData = useCounterStore((state) => state.setUserData);

  function createAccount() {
    // Reset errors
    setEmailError("")
    setPasswordError("")
    setNameError("")
    setRoleError("")
    
    // Validation
    let isValid = true
    if (!name.trim()) {
      setNameError("Full name is required")
      isValid = false
    }
    if (!email.trim()) {
      setEmailError("Email is required")
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Please enter a valid email")
      isValid = false
    }
    if (!password) {
      setPasswordError("Password is required")
      isValid = false
    } else if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters")
      isValid = false
    }
    if (!role) {
      setRoleError("Please select a role")
      isValid = false
    }

    if (!isValid) return

    setLoading(true)
    createUserWithEmailAndPassword(auth, email, password)
      .then(async (userCredential) => {
        const user = userCredential.user
        
        // Save additional user data to Firestore
        if (role == "barber") {
          await setDoc(doc(db, "users", user.uid), {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim() || null,
            role: role,
            createdAt: new Date().toISOString(),
            barberProfile: false
          });
        } else {
          await setDoc(doc(db, "users", user.uid), {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim() || null,
            role: role,
            createdAt: new Date().toISOString(),
          });
        }

        setUserData({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || "",
          role: role
        })
        
        router.push("/Dashboard")
      })
      .catch((error) => {
        if (error.code === "auth/email-already-in-use") {
          setEmailError("This email is already registered")
        } else if (error.code === "auth/invalid-email") {
          setEmailError("Please enter a valid email")
        } else if (error.code === "auth/weak-password") {
          setPasswordError("Password is too weak")
        } else {
          setPasswordError(error.message)
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }

  function handleLogin() {
    // Reset errors
    setEmailError("")
    setPasswordError("")
    
    // Validation
    let isValid = true
    if (!email.trim()) {
      setEmailError("Email is required")
      isValid = false
    }
    if (!password) {
      setPasswordError("Password is required")
      isValid = false
    }

    if (!isValid) return

    setLoading(true)
    signInWithEmailAndPassword(auth, email, password)
      .then((user) => {
        router.push("/Dashboard")
      })
      .catch((error) => {
        if (error.code === "auth/user-not-found") {
          setEmailError("No account found with this email")
        } else if (error.code === "auth/wrong-password") {
          setPasswordError("Incorrect password")
        } else if (error.code === "auth/invalid-email") {
          setEmailError("Please enter a valid email")
        } else {
          setPasswordError(error.message)
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }
  return (
    <div className='flex items-center justify-center min-h-screen w-full flex-col px-4 sm:px-6'>
      <h1 className='flex items-center gap-4 scroll-m-20 text-center text-3xl sm:text-4xl font-extrabold tracking-tight text-balance mb-3 sm:mb-4'><Scissors className='h-9 w-9'/>BarberVision</h1>
      <h3 className='mb-4 sm:mb-5 text-sm sm:text-base text-center'>Join the future of hairstvle visualization</h3>
      <div className='w-full max-w-md sm:max-w-lg md:max-w-xl p-6 sm:p-8 md:p-10 rounded-xl border border-neutral-700'>
        <div className='flex items-center justify-center w-full gap-2'>
          <Button 
            className='flex-1' 
            onClick={() => {
              setAuthState("login")
              // Reset form when switching
              setEmail("")
              setPassword("")
              setName("")
              setPhone("")
              setRole("")
              setEmailError("")
              setPasswordError("")
              setNameError("")
              setRoleError("")
            }} 
            variant={authState == "login" ? "default" : "secondary"}
          >
            Login
          </Button>
          <Button 
            className='flex-1' 
            onClick={() => {
              setAuthState("signup")
              // Reset form when switching
              setEmail("")
              setPassword("")
              setName("")
              setPhone("")
              setRole("")
              setEmailError("")
              setPasswordError("")
              setNameError("")
              setRoleError("")
            }} 
            variant={authState == "signup" ? "default" : "secondary"}
          >
            Signup
          </Button>
        </div>
        {authState == "login" ? (
          <div>
            <br/>
            <h1 className='mb-3 text-sm'>Email</h1>
            <Input 
              type="email"
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
            {emailError && <p className='text-red-500 text-sm mt-1'>{emailError}</p>}
            <br/>
            <br/>
            <h1 className='mb-3 text-sm'>Password</h1>
            <Input 
              type="password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            {passwordError && <p className='text-red-500 text-sm mt-1'>{passwordError}</p>}
            <br/>
            <br/>
            <Button onClick={handleLogin} disabled={loading} className="w-full sm:w-auto justify-center">
              {loading ? "Loading..." : "Login"} <ArrowRight/>
            </Button>
          </div>
        ):(
          <div>
            <br/>
            <h1 className='mb-3 text-sm'>Full Name</h1>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />
            {nameError && <p className='text-red-500 text-sm mt-1'>{nameError}</p>}
            <br/><br/>
            <h1 className='mb-3 text-sm'>Email</h1>
            <Input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
            {emailError && <p className='text-red-500 text-sm mt-1'>{emailError}</p>}
            <br/><br/>
            <h1 className='mb-3 text-sm'>Phone (Optional)</h1>
            <Input 
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
            />
            <br/><br/>
            <h1 className='mb-3 text-sm'>Password</h1>
            <Input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
            />
            {passwordError && <p className='text-red-500 text-sm mt-1'>{passwordError}</p>}
            <br/><br/>
            <h1 className='mb-3 text-sm'>I am a</h1>
            <Select value={role} onValueChange={(value) => setRole(value)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="barber">Barber — Offering my services</SelectItem>
                <SelectItem value="client">Client — Looking for a haircut</SelectItem>
              </SelectContent>
            </Select>
            {roleError && <p className='text-red-500 text-sm mt-1'>{roleError}</p>}
            <br/>
            <Button onClick={createAccount} disabled={loading} className="mt-4 w-full sm:w-auto justify-center">
              {loading ? "Creating Account..." : "Create Account"} <ArrowRight/>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default page