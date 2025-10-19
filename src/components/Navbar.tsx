'use client'

import Link from 'next/link'
import { useAuth } from './AuthProvider'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

export function Navbar() {
  const { user, signIn, signOut, loading } = useAuth()
  const pathname = usePathname()

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/breathing', label: 'Breathing' },
    { href: '/stats', label: 'Stats' },
    { href: '/tips', label: 'Tips' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="text-xl font-bold text-white">
            Stress Out
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  pathname === link.href
                    ? 'bg-white bg-opacity-30 text-white'
                    : 'text-white hover:bg-white hover:bg-opacity-20'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Section */}
          <div className="flex items-center space-x-4">
            {loading ? (
              <div className="w-8 h-8 border-2 border-white border-opacity-30 border-t-white rounded-full animate-spin"></div>
            ) : user ? (
              <div className="flex items-center space-x-3">
                {/* User Info */}
                <div className="hidden sm:flex items-center space-x-2 glass rounded-lg px-3 py-2">
                  {user.user_metadata?.avatar_url && (
                    <Image
                      src={user.user_metadata.avatar_url}
                      alt="User Avatar"
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-white">
                      {user.user_metadata?.full_name || 'User'}
                    </span>
                    <span className="text-xs text-white text-opacity-70">
                      {user.email}
                    </span>
                  </div>
                </div>

                {/* Sign Out Button */}
                <button
                  onClick={signOut}
                  className="bg-red-500 bg-opacity-80 hover:bg-opacity-100 text-white px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center space-x-2"
                >
                  <span>👤</span>
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={signIn}
                className="bg-blue-500 bg-opacity-80 hover:bg-opacity-100 text-white px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center space-x-2"
              >
                <span>🔐</span>
                <span>Sign In with Google</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${
                pathname === link.href
                  ? 'bg-white bg-opacity-30 text-white'
                  : 'text-white hover:bg-white hover:bg-opacity-20'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
