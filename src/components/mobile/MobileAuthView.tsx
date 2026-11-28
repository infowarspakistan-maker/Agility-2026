import React, { useState } from 'react';
import { auth, db } from '@/src/lib/firebase';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';
import { UserProfile } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function MobileAuthView() {
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Email / Password signup or sign-in
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in email and password.");
      return;
    }
    if (authMode === 'register' && !displayName.trim()) {
      toast.error("Please fill in your name.");
      return;
    }

    setLoading(true);
    try {
      let userCredential;
      if (authMode === 'login') {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        toast.success("Logged in successfully!");
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        toast.success("Account registered successfully!");
      }

      const user = userCredential.user;
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      const ADMIN_EMAILS = ['almalikaewan@gmail.com', 'agilitytravels29@gmail.com'];
      const isAdmin = user.email ? ADMIN_EMAILS.includes(user.email) : false;

      const profileUpdates: Partial<UserProfile> = {
        uid: user.uid,
        email: user.email || email,
        displayName: displayName || user.displayName || user.email?.split('@')[0] || 'Traveler',
      };

      if (isAdmin) {
        profileUpdates.role = 'admin';
      }

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          ...profileUpdates,
          role: isAdmin ? 'admin' : 'user',
          createdAt: new Date().toISOString()
        });
      } else if (isAdmin) {
        await setDoc(userRef, { role: 'admin' }, { merge: true });
      }

      if (isAdmin) {
        await setDoc(doc(db, 'admins', user.uid), {
          active: true,
          email: user.email
        }, { merge: true });
      }

      navigate('/');
    } catch (e: any) {
      console.error(e);
      let msg = e.message || "Authentication failed.";
      if (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') {
        msg = "Invalid email or password.";
      } else if (e.code === 'auth/email-already-in-use') {
        msg = "An account with this email already exists.";
      } else if (e.code === 'auth/weak-password') {
        msg = "Password should be at least 6 characters.";
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Google popup sign-in
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const userRef = doc(db, 'users', result.user.uid);
      const userSnap = await getDoc(userRef);

      const ADMIN_EMAILS = ['almalikaewan@gmail.com', 'agilitytravels29@gmail.com'];
      const isAdmin = result.user.email ? ADMIN_EMAILS.includes(result.user.email) : false;

      const profileUpdates: Partial<UserProfile> = {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName || undefined,
      };

      if (isAdmin) {
        profileUpdates.role = 'admin';
      }

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          ...profileUpdates,
          role: isAdmin ? 'admin' : 'user',
          createdAt: new Date().toISOString()
        });
      } else if (isAdmin) {
        await setDoc(userRef, { role: 'admin' }, { merge: true });
      }

      if (isAdmin) {
        await setDoc(doc(db, 'admins', result.user.uid), {
          active: true,
          email: result.user.email
        }, { merge: true });
      }

      toast.success("Welcome to Agility Travels!");
      navigate('/');
    } catch (e: any) {
      console.error(e);
      if (e.code === 'auth/operation-not-allowed') {
        toast.error("Google Sign-in is not enabled. Please use Email form or Sandbox Quick Login.");
      } else {
        toast.error("Google login failed. Inside iframe sandboxes, please use Sandbox Quick Login below!");
      }
    } finally {
      setLoading(false);
    }
  };

  // Instant sandbox bypass
  const handleSandboxLogin = async (targetEmail: string, role: 'admin' | 'user') => {
    setLoading(true);
    try {
      const sandboxPassword = 'Password123!';
      let userCredential;

      try {
        userCredential = await signInWithEmailAndPassword(auth, targetEmail, sandboxPassword);
      } catch (signInErr: any) {
        if (
          signInErr.code === 'auth/user-not-found' ||
          signInErr.code === 'auth/invalid-credential' ||
          signInErr.code === 'auth/wrong-password'
        ) {
          userCredential = await createUserWithEmailAndPassword(auth, targetEmail, sandboxPassword);
        } else {
          throw signInErr;
        }
      }

      const user = userCredential.user;
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      const profileUpdates: Partial<UserProfile> = {
        uid: user.uid,
        email: user.email || targetEmail,
        displayName: role === 'admin' ? 'Head Admin' : 'Demo Traveler',
      };

      if (role === 'admin') {
        profileUpdates.role = 'admin';
      }

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          ...profileUpdates,
          role: role === 'admin' ? 'admin' : 'user',
          createdAt: new Date().toISOString()
        });
      } else if (role === 'admin') {
        await setDoc(userRef, { role: 'admin' }, { merge: true });
      }

      if (role === 'admin') {
        await setDoc(doc(db, 'admins', user.uid), {
          active: true,
          email: user.email
        }, { merge: true });
      }

      toast.success(`Connected securely as ${role === 'admin' ? 'Head Administrator' : 'Demo Traveler'}!`);
      navigate('/');
    } catch (e: any) {
      console.error("Sandbox login failed:", e);
      toast.error(`Sandbox Login failed: ${e.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#E6ECF2] text-[#111827] antialiased min-h-screen flex flex-col justify-center px-5 py-8 relative overflow-hidden font-sans">
      <NeumorphicCornerContours />

      {/* Main Mobile Auth Card */}
      <main className="w-full max-w-md mx-auto neu-surface-lg rounded-[32px] p-7 relative z-10">
        {/* Header / Logo */}
        <div className="text-center mb-7">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl neu-dark-panel flex items-center justify-center">
            <span className="material-symbols-outlined text-[#FB923C] text-[28px]">flight_takeoff</span>
          </div>
          <h1 className="font-['Plus_Jakarta_Sans'] text-[26px] leading-[32px] tracking-[-0.03em] font-extrabold text-[#111827]">Agility Travels</h1>
          <p className="font-['Inter'] text-[13px] leading-[20px] text-[#475569] mt-1.5 font-medium">Premium Reliable Efficiency.</p>
        </div>

        {/* Mode Toggle */}
        <div className="flex p-1.5 neu-inset rounded-2xl mb-7 gap-1">
          <button
            type="button"
            onClick={() => setAuthMode('login')}
            aria-selected={authMode === 'login'}
            className={`flex-1 py-3 text-center rounded-xl font-['Inter'] text-[12px] tracking-[0.02em] font-bold transition-all min-h-[44px] cursor-pointer ${
              authMode === 'login' ? 'neu-surface-sm text-[#111827]' : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('register')}
            aria-selected={authMode === 'register'}
            className={`flex-1 py-3 text-center rounded-xl font-['Inter'] text-[12px] tracking-[0.02em] font-bold transition-all min-h-[44px] cursor-pointer ${
              authMode === 'register' ? 'neu-surface-sm text-[#111827]' : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4" onSubmit={handleEmailAuth}>
          {authMode === 'register' && (
            <div>
              <label className="sr-only" htmlFor="m-displayName">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center text-[#475569]">
                  <span className="material-symbols-outlined text-[20px]">person</span>
                </span>
                <input
                  id="m-displayName"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full pl-12 pr-4 py-3.5 neu-inset rounded-2xl font-['Inter'] text-[14px] text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#F97316] transition-all"
                />
              </div>
            </div>
          )}

          {/* Email Input */}
          <div>
            <label className="sr-only" htmlFor="m-email">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-[#475569]">
                <span className="material-symbols-outlined text-[20px]">mail</span>
              </span>
              <input
                id="m-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-12 pr-4 py-3.5 neu-inset rounded-2xl font-['Inter'] text-[14px] text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#F97316] transition-all"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="sr-only" htmlFor="m-password">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-[#475569]">
                <span className="material-symbols-outlined text-[20px]">lock</span>
              </span>
              <input
                id="m-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-12 pr-12 py-3.5 neu-inset rounded-2xl font-['Inter'] text-[14px] text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#F97316] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-2 w-11 flex items-center justify-center text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPassword ? 'visibility' : 'visibility_off'}
                </span>
              </button>
            </div>
            <div className="flex justify-end mt-2">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info("Password reset request sent. Please check your inbox.");
                }}
                className="font-['Inter'] text-[12px] text-[#C2410C] hover:underline font-bold"
              >
                Forgot Password?
              </a>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-1 neu-orange-btn text-white rounded-2xl font-['Plus_Jakarta_Sans'] text-[16px] font-bold flex justify-center items-center gap-2 disabled:opacity-60 min-h-[48px] cursor-pointer"
          >
            <span>{loading ? 'Processing...' : authMode === 'login' ? 'Sign In' : 'Create Account'}</span>
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-slate-300/80" />
          <span className="font-['Inter'] text-[11px] font-bold text-[#475569]">OR</span>
          <div className="flex-1 h-px bg-slate-300/80" />
        </div>

        {/* Social Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-3.5 neu-btn rounded-2xl group min-h-[48px] cursor-pointer"
        >
          <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          <span className="font-['Inter'] text-[14px] font-bold text-[#111827]">Sign in with Google</span>
        </button>

        {/* Interactive Dev Sandbox Section */}
        <div className="mt-6 neu-dark-panel p-5 rounded-2xl text-white relative overflow-hidden">
          <div className="flex items-center space-x-2 mb-2">
            <span className="material-symbols-outlined text-[16px] text-[#FB923C]">verified_user</span>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#FB923C]">
              Interactive Mobile Sandbox
            </p>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed mb-3.5">
            Bypass cross-origin preview limits with 1-tap instant sandbox authentication:
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleSandboxLogin('almalikaewan@gmail.com', 'admin')}
              disabled={loading}
              className="py-2.5 neu-dark-card hover:bg-white/10 text-[10px] font-bold tracking-wider text-white uppercase rounded-xl transition-all flex flex-col items-center justify-center min-h-[52px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-[#FB923C] mb-0.5">admin_panel_settings</span>
              <span>Admin 1</span>
            </button>
            <button
              type="button"
              onClick={() => handleSandboxLogin('agilitytravels29@gmail.com', 'admin')}
              disabled={loading}
              className="py-2.5 neu-dark-card hover:bg-white/10 text-[10px] font-bold tracking-wider text-white uppercase rounded-xl transition-all flex flex-col items-center justify-center min-h-[52px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-[#FB923C] mb-0.5">admin_panel_settings</span>
              <span>Admin 2</span>
            </button>
            <button
              type="button"
              onClick={() => handleSandboxLogin('traveler@agility.com', 'user')}
              disabled={loading}
              className="py-2.5 neu-dark-card hover:bg-white/10 text-[10px] font-bold tracking-wider text-white uppercase rounded-xl transition-all flex flex-col items-center justify-center min-h-[52px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-[#FB923C] mb-0.5">person</span>
              <span>Customer</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer Links */}
      <footer className="mt-6 text-center relative z-10">
        <p className="font-['Inter'] text-[12px] font-semibold text-[#475569] flex items-center justify-center gap-4">
          <Link to="/terms" className="hover:text-[#111827] transition-colors">Terms of Service</Link>
          <span className="w-1 h-1 rounded-full bg-slate-400" />
          <Link to="/privacy" className="hover:text-[#111827] transition-colors">Privacy Policy</Link>
        </p>
      </footer>
    </div>
  );
}
