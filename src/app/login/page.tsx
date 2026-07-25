'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Leaf, Lock, Mail, User, Shield, ArrowRight, Heart, HeartHandshake, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('customer');
  const router = useRouter();

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'admin') {
      router.push('/admin');
    } else if (role === 'fulfilment') {
      router.push('/fulfillment');
    } else if (role === 'driver') {
      router.push('/driver/deliveries');
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#f7f8f6] via-[#e2e3e1] to-[#bfc9bf]/30">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80">
        
        {/* Left Side: Generated Customer Care Hero Background & Message */}
        <div className="md:col-span-6 relative text-white p-8 lg:p-12 flex flex-col justify-between overflow-hidden bg-slate-900 min-h-[480px]">
          {/* Generated Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
            style={{ backgroundImage: `url('/customer_care_hero.png')` }}
          />
          {/* Dark Overlay Gradient for Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f4c5c] via-[#0f4c5c]/80 to-slate-900/60" />

          {/* Top Badge */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-emerald-300 text-xs font-bold border border-white/20 shadow-xs mb-6">
              <Heart className="w-4 h-4 text-emerald-400 fill-emerald-400" /> Customer First Philosophy
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight mb-3">
              We Care For Every Harvest & Every Home.
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-md">
              From continuous cold-chain tracking to white-glove doorstep delivery, our mission is to bring farm-fresh nutrition with absolute care and zero compromise.
            </p>
          </div>

          {/* Middle Customer Care Highlights */}
          <div className="relative z-10 space-y-3 my-6">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">100% Satisfaction Promise</h4>
                <p className="text-[11px] text-slate-300">Instant full refund or replacement if anything is less than perfect.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15">
              <div className="p-2 rounded-xl bg-blue-500/20 text-blue-300">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Eco-Friendly Insulation</h4>
                <p className="text-[11px] text-slate-300">Packaged with 100% biodegradable insulated cold crates.</p>
              </div>
            </div>
          </div>

          {/* Bottom Footer Note */}
          <div className="relative z-10 pt-4 border-t border-white/20 flex items-center justify-between text-xs text-slate-300">
            <span>24/7 Dedicated Care Line</span>
            <span className="font-bold text-emerald-300">+1 (800) 555-FRESH</span>
          </div>
        </div>

        {/* Right Side: Interactive Login / Register Form */}
        <div className="md:col-span-6 p-8 lg:p-12 flex flex-col justify-center bg-white">
          {/* Form Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                isLogin ? 'bg-white text-[#0f4c5c] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                !isLogin ? 'bg-white text-[#0f4c5c] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mb-5">
            <h3 className="text-2xl font-bold text-[#0f4c5c]">
              {isLogin ? 'Welcome Back!' : 'Join SmartRetailX Platform'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isLogin
                ? 'Select your role and enter your credentials'
                : 'Experience peak freshness with personalized service'}
            </p>
          </div>

          {/* Role Picker */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-700 mb-2">Select Access Role</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'customer', label: 'Customer Store' },
                { id: 'admin', label: 'Store Admin' },
                { id: 'fulfilment', label: 'Fulfillment Staff' },
                { id: 'driver', label: 'Fleet Driver' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`py-2 px-3 text-xs font-medium rounded-lg border transition-all ${
                    role === r.id
                      ? 'border-[#0f4c5c] bg-[#0f4c5c] text-white font-bold shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 bg-slate-50'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Jane Doe"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  defaultValue={
                    role === 'admin'
                      ? 'admin@smartretailx.io'
                      : role === 'fulfilment'
                      ? 'fulfilment@smartretailx.io'
                      : role === 'driver'
                      ? 'driver@smartretailx.io'
                      : 'customer@gmail.com'
                  }
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                {isLogin && (
                  <span className="text-[11px] text-[#3a86ff] hover:underline cursor-pointer">
                    Forgot password?
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  defaultValue="••••••••••••"
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                />
              </div>
            </div>

            {isLogin && (
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                  <input type="checkbox" defaultChecked className="rounded text-[#0f4c5c] focus:ring-0" />
                  Remember me on this device
                </label>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#0f4c5c] hover:bg-[#093440] text-white py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all mt-2 cursor-pointer"
            >
              {isLogin ? `Sign In as ${role.toUpperCase()}` : 'Create Customer Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Social Auth */}
          <div className="mt-6">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[11px] text-slate-400 uppercase font-semibold">
                Or continue with
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <button
                type="button"
                onClick={() => alert('Signing in with Google...')}
                className="py-2.5 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                Google
              </button>

              <button
                type="button"
                onClick={() => alert('Signing in with Apple...')}
                className="py-2.5 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <svg className="w-4 h-4 fill-current text-slate-900" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.66-.82 1.11-1.96.99-3.1-.96.04-2.13.64-2.81 1.44-.61.71-1.14 1.87-1 3 .01.01.02.01.03.01.08 0 2.13-.53 2.79-1.35z"/>
                </svg>
                Apple
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
