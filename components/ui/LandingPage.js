'use client'
import { ArrowRight, ArrowDown, Calendar, Check, Scissors, Star, User } from 'lucide-react'
import React from 'react'
import { Button } from './button'
import { useRouter } from 'next/navigation'

function LandingPage() {
  const router = useRouter();
  return (
    <div className='min-h-screen w-full bg-gradient-to-b from-neutral-900 via-neutral-950 to-black text-white'>
      {/* Top Nav */}
      <div className='w-full px-4 sm:px-6 lg:px-10 py-5 flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <Scissors className='h-7 w-7 text-amber-300'/>
          <span className='text-lg sm:text-xl font-bold tracking-tight'>BarberVision</span>
        </div>
        <div className='hidden sm:flex items-center gap-3'>
          <Button variant="secondary" onClick={() => router.push('/Auth')}>
            Login
          </Button>
          <Button onClick={() => router.push('/Auth')}>
            Get Started <ArrowRight/>
          </Button>
        </div>
        <div className='sm:hidden'>
          <Button size="sm" onClick={() => router.push('/Auth')} className='px-3'>Start <ArrowRight className='h-4 w-4'/></Button>
        </div>
      </div>

      {/* Hero */}
      <section className='px-4 sm:px-6 lg:px-10 pt-6 sm:pt-12 lg:pt-20'>
        <div className='max-w-5xl mx-auto text-center'>
          <h1 className='text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 sm:mb-6'>
            Visualize your next haircut before you sit down
          </h1>
          <p className='text-neutral-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto'>
            Design avatars, preview styles, and book top-rated barbers—without the guesswork. Your best cut starts with BarberVision.
          </p>
          <div className='mt-6 sm:mt-8 flex items-center justify-center gap-3 sm:gap-4'>
            <Button onClick={() => router.push('/Auth')} className='px-6 sm:px-8'>
              Create your free account <ArrowRight/>
            </Button>
            <Button variant='secondary' onClick={() => {
              const el = document.getElementById('features');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}>
              See how it works <ArrowDown/>
            </Button>
          </div>
        </div>

        {/* Hero Preview */}
        <div className='max-w-6xl mx-auto mt-10 sm:mt-14'>
          <div className='rounded-2xl border border-neutral-800 bg-neutral-900/40 backdrop-blur p-4 sm:p-6 md:p-8'>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6'>
              <div className='md:col-span-2 rounded-xl border border-neutral-800 p-4 sm:p-6 bg-neutral-950'>
                <div className='flex items-center justify-between mb-4'>
                  <h3 className='text-amber-300 font-semibold'>Style Preview</h3>
                  <span className='text-xs text-neutral-400'>Live</span>
                </div>
                <div className='aspect-[16/9] w-full rounded-lg bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-950 flex items-center justify-center'>
                  <Scissors className='h-10 w-10 text-neutral-500'/>
                </div>
              </div>
              <div className='space-y-4'>
                <div className='rounded-xl border border-neutral-800 p-4 bg-neutral-950'>
                  <h4 className='font-semibold mb-2'>Pick a base style</h4>
                  <div className='flex flex-wrap gap-2'>
                    {['Fade','Buzz','Pompadour','Quiff'].map((s) => (
                      <span key={s} className='px-3 py-1 rounded-lg border border-neutral-700 text-xs text-neutral-300'>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className='rounded-xl border border-neutral-800 p-4 bg-neutral-950'>
                  <h4 className='font-semibold mb-2'>Tune your look</h4>
                  <div className='flex items-center justify-between text-sm text-neutral-300'>
                    <span>Length</span><span className='text-neutral-500'>Medium</span>
                  </div>
                  <div className='flex items-center justify-between text-sm text-neutral-300 mt-2'>
                    <span>Beard</span><span className='text-neutral-500'>Light stubble</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id='features' className='px-4 sm:px-6 lg:px-10 py-12 sm:py-16'>
        <div className='max-w-6xl mx-auto'>
          <h2 className='text-2xl sm:text-3xl font-bold tracking-tight text-center'>Everything you need for a confident cut</h2>
          <p className='text-neutral-400 text-center max-w-2xl mx-auto mt-3'>
            From inspiration to appointment—BarberVision brings your haircut journey into one seamless flow.
          </p>
          <div className='mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6'>
            {[{
              icon: <User className='h-5 w-5'/>,
              title: 'Personalized profiles',
              desc: 'Save styles, preferences, and share with your barber.',
            },{
              icon: <Scissors className='h-5 w-5'/>,
              title: 'Visual style preview',
              desc: 'See it before you commit with avatar-based previews.',
            },{
              icon: <Calendar className='h-5 w-5'/>,
              title: 'Easy booking',
              desc: 'Find and schedule time with barbers near you.',
            },{
              icon: <Star className='h-5 w-5'/>,
              title: 'Preferences & favorites',
              desc: 'Track your favorite barbers and specialties.',
            }].map((f) => (
              <div key={f.title} className='rounded-xl border border-neutral-800 bg-neutral-950 p-5'>
                <div className='flex items-center gap-2 text-amber-300'>
                  {f.icon}
                  <span className='font-semibold'>{f.title}</span>
                </div>
                <p className='text-neutral-400 text-sm mt-2'>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className='px-4 sm:px-6 lg:px-10 py-12 sm:py-16'>
        <div className='max-w-5xl mx-auto'>
          <h2 className='text-2xl sm:text-3xl font-bold tracking-tight text-center'>How it works</h2>
          <div className='mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6'>
            {[{
              step: '1',
              title: 'Create your look',
              desc: 'Choose a base style and tune details like length and beard.',
            },{
              step: '2',
              title: 'Preview & save',
              desc: 'Save your favorite looks and share them with your barber.',
            },{
              step: '3',
              title: 'Book a pro',
              desc: 'Schedule with a nearby barber who matches your style.',
            }].map((s) => (
              <div key={s.step} className='rounded-xl border border-neutral-800 bg-neutral-950 p-6'>
                <div className='w-8 h-8 rounded-full bg-amber-300 text-black flex items-center justify-center font-bold'>{s.step}</div>
                <h4 className='mt-3 font-semibold'>{s.title}</h4>
                <p className='text-neutral-400 text-sm mt-2'>{s.desc}</p>
                <div className='mt-4 flex items-center gap-2 text-emerald-400 text-sm'>
                  <Check className='h-4 w-4'/>Fast and simple
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className='px-4 sm:px-6 lg:px-10 pb-12 sm:pb-16'>
        <div className='max-w-5xl mx-auto rounded-2xl border border-neutral-800 bg-neutral-900/50 backdrop-blur p-6 sm:p-10 text-center'>
          <h3 className='text-xl sm:text-2xl font-bold'>Ready to see your next cut?</h3>
          <p className='text-neutral-300 mt-2'>Join BarberVision free and start designing your look today.</p>
          <div className='mt-5'>
            <Button onClick={() => router.push('/Auth')} className='px-8'>Get started <ArrowRight/></Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className='px-4 sm:px-6 lg:px-10 py-8 border-t border-neutral-900 text-neutral-400 text-sm'>
        <div className='max-w-6xl mx-auto flex items-center justify-between'>
          <span>© {new Date().getFullYear()} BarberVision</span>
          <span className='hidden sm:inline'>Built for confident hair decisions</span>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage