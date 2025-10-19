'use client'

import { useAuth } from '@/components/AuthProvider'
import Link from 'next/link'
import Image from 'next/image'

const stressReductions = [
  {
    title: "Practice Mindfulness",
    description: "Take 10 minutes daily to meditate and focus on the present moment. Mindfulness reduces cortisol and improves emotional regulation.",
    image: "https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=400&h=300&fit=crop"
  },
  {
    title: "Regular Exercise",
    description: "Physical activity releases endorphins and reduces stress hormones. Even a 20-minute walk can make a significant difference.",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop"
  },
  {
    title: "Quality Sleep",
    description: "Aim for 7-9 hours of sleep per night. Good sleep helps your body recover and better handle stress throughout the day.",
    image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=400&h=300&fit=crop"
  },
  {
    title: "Connect with Others",
    description: "Social support is crucial for stress management. Spend time with friends and family who lift you up.",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&h=300&fit=crop"
  },
  {
    title: "Healthy Eating",
    description: "A balanced diet supports your body's stress response. Avoid excessive caffeine and sugar which can increase anxiety.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop"
  },
  {
    title: "Time in Nature",
    description: "Spending time outdoors reduces cortisol levels and improves mood. Even 15 minutes in a park can help.",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop"
  },
  {
    title: "Creative Activities",
    description: "Engaging in art, music, or writing provides a healthy outlet for emotions and promotes relaxation.",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=300&fit=crop"
  },
  {
    title: "Set Boundaries",
    description: "Learn to say no and protect your personal time. Healthy boundaries prevent burnout and overwhelm.",
    image: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400&h=300&fit=crop"
  }
]

export default function HomePage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center text-center text-white overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-fixed"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1528319725582-ddc096101511?q=80&w=2000&auto=format&fit=crop')"
          }}
        >
          <div className="absolute inset-0 bg-indigo-600 bg-opacity-70"></div>
        </div>

        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div 
            className="w-full h-full"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '50px 50px',
              animation: 'drift 20s linear infinite'
            }}
          ></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h1 className="text-6xl md:text-8xl font-bold mb-4 text-shadow-lg animate-fadeInUp">
            Stress Out
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
            Breathe, relax, and find your calm
          </p>

          {/* Sign In Prompt */}
          {!user && (
            <div className="glass rounded-2xl p-8 mb-8 max-w-2xl mx-auto animate-fadeInUp" style={{ animationDelay: '0.6s' }}>
              <h3 className="text-2xl font-semibold mb-4">🔐 Sign in to track your progress</h3>
              <p className="opacity-90">
                Connect with Google to save your breathing sessions, monitor your health stats, and track your stress reduction journey.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fadeInUp" style={{ animationDelay: '0.9s' }}>
            <Link
              href="/breathing"
              className="glass hover:bg-opacity-30 border-2 border-white border-opacity-30 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-2 min-w-[200px] hover:transform hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="text-2xl">🫁</span>
              <span>Breathing Exercises</span>
            </Link>
            <Link
              href="/stats"
              className="glass hover:bg-opacity-30 border-2 border-white border-opacity-30 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-2 min-w-[200px] hover:transform hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="text-2xl">📊</span>
              <span>Health Stats</span>
            </Link>
            <Link
              href="/tips"
              className="glass hover:bg-opacity-30 border-2 border-white border-opacity-30 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-2 min-w-[200px] hover:transform hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="text-2xl">💡</span>
              <span>Stress Tips</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Infinite Scroll Cards */}
      <section className="bg-white py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-indigo-600">
            Ways to Reduce Stress
          </h2>
          <div className="flex animate-scroll hover:pause">
            {/* Duplicate cards for seamless scrolling */}
            {[...stressReductions, ...stressReductions].map((item, index) => (
              <div key={index} className="min-w-[350px] mx-4 bg-white rounded-2xl shadow-lg overflow-hidden hover:transform hover:-translate-y-2 transition-transform duration-300">
                <Image
                  src={item.image}
                  alt={item.title}
                  width={350}
                  height={200}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-3 text-indigo-600">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3D Cards Section */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16 text-indigo-600">
            How Breathing Reduces Stress
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="group perspective-1000">
              <div className="relative w-full h-96 transition-transform duration-600 transform-style-preserve-3d group-hover:rotate-y-10 group-hover:rotate-x-5 group-hover:scale-105">
                <div className="absolute inset-0 backface-hidden bg-white rounded-2xl shadow-2xl p-8 flex flex-col">
                  <Image
                    src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800"
                    alt="Nervous System"
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover rounded-xl mb-6"
                  />
                  <h3 className="text-xl font-semibold mb-4 text-indigo-600">
                    Activates Parasympathetic System
                  </h3>
                  <p className="text-gray-600 leading-relaxed flex-grow">
                    Deep breathing triggers your body's relaxation response, slowing heart rate and lowering blood pressure. It signals your brain that it's safe to calm down.
                  </p>
                </div>
              </div>
            </div>

            <div className="group perspective-1000">
              <div className="relative w-full h-96 transition-transform duration-600 transform-style-preserve-3d group-hover:rotate-y-10 group-hover:rotate-x-5 group-hover:scale-105">
                <div className="absolute inset-0 backface-hidden bg-white rounded-2xl shadow-2xl p-8 flex flex-col">
                  <Image
                    src="https://images.unsplash.com/photo-1499728603263-13726abce5fd?w=800"
                    alt="Oxygen Flow"
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover rounded-xl mb-6"
                  />
                  <h3 className="text-xl font-semibold mb-4 text-indigo-600">
                    Increases Oxygen Flow
                  </h3>
                  <p className="text-gray-600 leading-relaxed flex-grow">
                    Controlled breathing delivers more oxygen to your brain and muscles, improving clarity and reducing physical tension. Your body functions better when properly oxygenated.
                  </p>
                </div>
              </div>
            </div>

            <div className="group perspective-1000">
              <div className="relative w-full h-96 transition-transform duration-600 transform-style-preserve-3d group-hover:rotate-y-10 group-hover:rotate-x-5 group-hover:scale-105">
                <div className="absolute inset-0 backface-hidden bg-white rounded-2xl shadow-2xl p-8 flex flex-col">
                  <Image
                    src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800"
                    alt="Mindfulness"
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover rounded-xl mb-6"
                  />
                  <h3 className="text-xl font-semibold mb-4 text-indigo-600">
                    Promotes Mindfulness
                  </h3>
                  <p className="text-gray-600 leading-relaxed flex-grow">
                    Focusing on your breath anchors you in the present moment, breaking the cycle of anxious thoughts. It's a form of meditation that's always available to you.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
