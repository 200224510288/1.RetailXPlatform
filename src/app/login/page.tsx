'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api-client';
import { Leaf, Lock, Mail, User, Shield, ArrowRight, Heart, HeartHandshake, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        setMessage('Authenticating credentials with AWS Cognito User Pool & User Roles...');
        const res = await apiRequest<{ status: string; message: string; user: any }>('/users/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        if (res && res.status === 'SUCCESS' && res.user) {
          const u = res.user;
          const userRoles = [u.role || 'Customer'];

          if (typeof window !== 'undefined') {
            localStorage.setItem('user_id', u.user_id || u.id);
            localStorage.setItem('user_email', u.email);
            localStorage.setItem('user_name', u.fullName || u.first_name || email.split('@')[0]);
            localStorage.setItem('user_roles', JSON.stringify(userRoles));

            document.cookie = `user_email=${u.email}; path=/; max-age=86400; SameSite=Lax`;
            document.cookie = `user_name=${encodeURIComponent(u.fullName || email.split('@')[0])}; path=/; max-age=86400; SameSite=Lax`;
            document.cookie = `user_roles=${encodeURIComponent(JSON.stringify(userRoles))}; path=/; max-age=86400; SameSite=Lax`;
          }

          setMessage(`✅ Authenticated! Welcome back, ${u.fullName || u.email}. Redirecting...`);

          setTimeout(() => {
            if (userRoles.includes('StoreAdmin')) {
              router.push('/admin');
            } else if (userRoles.includes('WarehouseStaff')) {
              router.push('/fulfillment');
            } else if (userRoles.includes('DeliveryStaff')) {
              router.push('/driver/deliveries');
            } else {
              router.push('/');
            }
          }, 1000);
        } else {
          setMessage(`❌ Login Error: ${res?.message || 'Invalid credentials'}`);
        }
      } else {
        setMessage('Registering new user in AWS Cognito User Pool & User Profiles table...');
        const createRes = await apiRequest<{ status: string; message: string; user: any }>('/users', {
          method: 'POST',
          body: JSON.stringify({
            email,
            password,
            fullName: fullName || email.split('@')[0],
            role: 'Customer'
          })
        });

        if (createRes && createRes.status === 'SUCCESS' && createRes.user) {
          const u = createRes.user;
          const displayName = fullName || u.first_name || email.split('@')[0];
          const userRoles = ['Customer'];

          if (typeof window !== 'undefined') {
            localStorage.setItem('user_id', u.user_id);
            localStorage.setItem('user_email', u.email);
            localStorage.setItem('user_name', displayName);
            localStorage.setItem('user_roles', JSON.stringify(userRoles));

            document.cookie = `user_email=${u.email}; path=/; max-age=86400; SameSite=Lax`;
            document.cookie = `user_name=${encodeURIComponent(displayName)}; path=/; max-age=86400; SameSite=Lax`;
            document.cookie = `user_roles=${encodeURIComponent(JSON.stringify(userRoles))}; path=/; max-age=86400; SameSite=Lax`;
          }

          setMessage(`🎉 Account Created & Logged In as ${displayName}! Redirecting to shop...`);

          setTimeout(() => {
            router.push('/');
          }, 1200);
        } else {
          setMessage(`❌ Account Creation Failed: ${createRes?.message || 'Unknown error'}`);
        }
      }
    } catch (err: any) {
      setMessage(`❌ Error: ${err.message || 'Connection error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#f7f8f6] via-[#e2e3e1] to-[#bfc9bf]/30 font-sans">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80">
        
        {/* Left Side: Customer Care Hero */}
        <div className="md:col-span-6 relative text-white p-8 lg:p-12 flex flex-col justify-between overflow-hidden bg-slate-900 min-h-[480px]">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
            style={{ backgroundImage: `url('/customer_care_hero.png')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#004527] via-[#004527]/80 to-slate-900/60" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-[#b9f474] text-xs font-bold border border-white/20 shadow-xs mb-6">
              <Heart className="w-4 h-4 text-[#b9f474] fill-[#b9f474]" /> SmartRetailX AWS Cognito Identity
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight mb-3">
              We Care For Every Harvest & Every Home.
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-md">
              Connected directly to AWS Cognito User Pool <code className="font-mono text-[#b9f474]">ap-south-1_tAwO7NNMN</code>.
            </p>
          </div>

          <div className="relative z-10 space-y-3 my-6">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-[#aef2c4]">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">AWS Cognito Authentication</h4>
                <p className="text-[11px] text-slate-300">Creates & authenticates user profiles directly in AWS Cognito User Pool.</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/20 flex items-center justify-between text-xs text-slate-300">
            <span>Customer Service Line</span>
            <span className="font-bold text-[#b9f474]">+1 (800) 555-FRESH</span>
          </div>
        </div>

        {/* Right Side: Interactive Login / Register Form */}
        <div className="md:col-span-6 p-8 lg:p-12 flex flex-col justify-center bg-white">
          
          <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
            <button
              onClick={() => { setIsLogin(true); setMessage(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                isLogin ? 'bg-[#004527] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setMessage(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                !isLogin ? 'bg-[#004527] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mb-5">
            <h3 className="text-2xl font-black text-[#004527]">
              {isLogin ? 'Customer Sign In' : 'Create Customer Account'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isLogin
                ? 'Sign in with your email and password authenticated by AWS Cognito User Pool'
                : 'Register a new customer account directly in AWS Cognito User Pool (ap-south-1_tAwO7NNMN)'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kasun@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-slate-700">Password</label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>
            </div>

            {message && (
              <div className="p-3 bg-[#f7f8f6] border border-slate-200 rounded-xl text-xs font-bold text-[#004527]">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#004527] hover:bg-[#1b5e3b] text-white py-3.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all mt-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In as Customer' : 'Create & Save Customer Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
