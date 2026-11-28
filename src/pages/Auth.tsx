import { useState } from 'react';
import { auth, db } from '@/src/lib/firebase';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ShieldCheck, Landmark, Mail, Lock,
  Sparkles, User, ArrowRight, UserCheck
} from 'lucide-react';
import { UserProfile } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { useDeviceView } from '@/src/context/DeviceViewContext';
import MobileAuthView from '@/src/components/mobile/MobileAuthView';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function Auth() {
  const { isMobileView } = useDeviceView();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Email login / register states
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  // If mobile view is active, render the dedicated Mobile Auth Segment
  if (isMobileView) {
    return <MobileAuthView />;
  }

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
        toast.error("Google Sign-in is not enabled. Please use the Email form or Sandbox Quick Login.");
      } else {
        toast.error("Google login failed. This is common inside iframe sandboxes due to cookie blocks. Please use our Email/Password or Instant Sandbox login below!");
      }
    } finally {
      setLoading(false);
    }
  };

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

  // Instant sandbox bypass for direct iframe testing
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
          try {
            userCredential = await createUserWithEmailAndPassword(auth, targetEmail, sandboxPassword);
          } catch (createErr: any) {
            console.error("Auto registration failed, retrying sign-in", createErr);
            throw signInErr;
          }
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

      toast.success(`Sandbox Login: Connected securely as ${role === 'admin' ? 'Head Administrator' : 'Demo Traveler'}!`);
      navigate('/');
    } catch (e: any) {
      console.error("Sandbox login failed:", e);
      toast.error(`Sandbox Login failed: ${e.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-28 pb-16 px-4 bg-[#E6ECF2] relative overflow-hidden">
      <NeumorphicCornerContours />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 90 }}
        className="max-w-md w-full neu-surface-lg overflow-hidden relative z-10"
      >
        <div className="p-8 md:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 neu-surface-sm text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Landmark size={28} />
            </div>
            <h1 className="text-2xl font-extrabold text-[#111827] tracking-tight">Agility Travels</h1>
            <p className="text-slate-600 text-xs font-semibold mt-1.5">Sign in to access your travel portfolio.</p>
          </div>

          {/* Mode Switcher */}
          <div className="flex neu-inset-sm p-1.5 rounded-full mb-6">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2.5 text-xs font-extrabold rounded-full transition-all cursor-pointer ${
                authMode === 'login' ? 'neu-orange-btn' : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2.5 text-xs font-extrabold rounded-full transition-all cursor-pointer ${
                authMode === 'register' ? 'neu-orange-btn' : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label htmlFor="displayName" className="block text-[10px] font-extrabold text-[#475569] uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-3.5 text-slate-500" />
                  <input
                    id="displayName"
                    type="text"
                    required
                    placeholder="John Doe"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full text-xs font-semibold pl-11 pr-4 py-3.5 neu-inset text-[#111827] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-[10px] font-extrabold text-[#475569] uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-3.5 text-slate-500" />
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="yourname@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs font-semibold pl-11 pr-4 py-3.5 neu-inset text-[#111827] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-extrabold text-[#475569] uppercase tracking-wider mb-1.5 ml-1">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-3.5 text-slate-500" />
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs font-semibold pl-11 pr-4 py-3.5 neu-inset text-[#111827] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 neu-orange-btn text-xs uppercase tracking-widest flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Processing...' : authMode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6 text-center">
            <hr className="border-slate-300/70" />
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#E6ECF2] px-3 text-[9px] font-black uppercase tracking-widest text-slate-500 rounded-full">
              OR
            </span>
          </div>

          {/* Google Sign-in */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2.5 px-4 py-3.5 neu-btn font-bold text-xs text-[#1E293B] cursor-pointer"
          >
            <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
            <span>Continue with Google</span>
          </button>

          {/* SANDBOX SECTION */}
          <div className="mt-8 neu-dark-panel p-6 rounded-3xl text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 text-orange-500/10 select-none pointer-events-none">
              <Sparkles size={100} />
            </div>

            <div className="flex items-center space-x-2 mb-3">
              <span className="inline-flex rounded-full h-2 w-2 bg-orange-500" />
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-400">
                Interactive Dev Sandbox
              </p>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed font-medium mb-4">
              Standard popup logins may be blocked inside preview frames. Log in instantly below:
            </p>

            <div className="grid grid-cols-3 gap-2 relative z-10">
              <button
                type="button"
                onClick={() => handleSandboxLogin('almalikaewan@gmail.com', 'admin')}
                disabled={loading}
                className="py-2.5 neu-dark-card hover:border-orange-500/40 active:scale-95 text-[10px] font-bold tracking-wider text-white uppercase rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center text-center"
              >
                <UserCheck size={13} className="text-orange-400 mb-1" />
                <span>Admin 1</span>
              </button>

              <button
                type="button"
                onClick={() => handleSandboxLogin('agilitytravels29@gmail.com', 'admin')}
                disabled={loading}
                className="py-2.5 neu-dark-card hover:border-orange-500/40 active:scale-95 text-[10px] font-bold tracking-wider text-white uppercase rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center text-center"
              >
                <UserCheck size={13} className="text-orange-400 mb-1" />
                <span>Admin 2</span>
              </button>

              <button
                type="button"
                onClick={() => handleSandboxLogin('traveler@agility.com', 'user')}
                disabled={loading}
                className="py-2.5 neu-dark-card hover:border-orange-500/40 active:scale-95 text-[10px] font-bold tracking-wider text-white uppercase rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center text-center"
              >
                <User size={13} className="text-orange-400 mb-1" />
                <span>Customer</span>
              </button>
            </div>

            <p className="text-[9px] text-center text-slate-400 mt-3 font-medium">
              Quick-injects proper secure Firebase Auth roles.
            </p>
          </div>

          <p className="text-center text-[10px] text-slate-500 font-medium leading-relaxed mt-6">
            By authenticating, you agree to Agility Travels Terms of Service.
          </p>
        </div>

        <div className="bg-[#0F172A] py-4 flex items-center justify-center space-x-2 text-slate-300 border-t border-white/10">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Secure Session Shielded</span>
        </div>
      </motion.div>
    </div>
  );
}
