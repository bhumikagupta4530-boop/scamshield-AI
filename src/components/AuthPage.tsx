import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, User, Lock, Mail, ArrowLeft, KeyRound, Sparkles, ShieldCheck } from 'lucide-react';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
  onNavigate: (view: string) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login', onNavigate }) => {
  const { login, showToast } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);

  // Form Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (mode === 'login') {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });

        const data = await res.json();
        if (res.ok) {
          login(data.token, data.user);
          onNavigate('dashboard');
        } else {
          showToast(data.error || 'Login failed', 'error');
        }
      } catch {
        showToast('Server connection error. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    } else if (mode === 'signup') {
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, fullName }),
        });

        const data = await res.json();
        if (res.ok) {
          login(data.token, data.user);
          onNavigate('dashboard');
        } else {
          showToast(data.error || 'Registration failed', 'error');
        }
      } catch {
        showToast('Server connection error. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    } else {
      // Forgot password trigger (simulated)
      setTimeout(() => {
        setLoading(false);
        showToast(`If account matches ${forgotEmail}, a secure reset link will be sent!`, 'success');
        setMode('login');
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col justify-center items-center px-4 relative overflow-hidden font-sans">
      
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.015)_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none" />

      {/* Floating Back Button */}
      <button
        onClick={() => onNavigate('landing')}
        className="absolute top-8 left-8 flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800/80 hover:border-blue-500/50 text-slate-300 hover:text-white rounded-xl transition-all text-xs font-semibold shadow-xl"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>

      <div className="w-full max-w-md relative z-10">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex p-2 bg-blue-500/10 border border-blue-500/20 rounded-2xl shadow-xl mb-4"
          >
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
              <ShieldCheck className="w-6 h-6 stroke-[2]" />
            </div>
          </motion.div>
          
          <h2 className="text-2xl font-black text-white tracking-tight font-sans">
            {mode === 'login' && 'Sign in to client console'}
            {mode === 'signup' && 'Instantiate shield node'}
            {mode === 'forgot' && 'Initialize credentials override'}
          </h2>
          <p className="text-slate-400 text-xs mt-2 leading-relaxed max-w-sm mx-auto">
            {mode === 'login' && 'Authorize deep scans, secure logs, and brand verification heuristics.'}
            {mode === 'signup' && 'Begin deploying multi-vector anti-fraud protection algorithms today.'}
            {mode === 'forgot' && 'Recover secure parameters with zero-telemetry identity validation.'}
          </p>
        </div>

        {/* Auth Glass Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="bg-slate-900 border border-slate-800/80 rounded-[20px] p-8 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle line decoration */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <AnimatePresence mode="popLayout">
              {mode === 'signup' && (
                <motion.div
                  key="fullNameInput"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono">Full Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                      <User className="w-4 h-4 text-blue-400" />
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Operator Name"
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-all font-sans"
                    />
                  </div>
                </motion.div>
              )}

              {mode !== 'forgot' ? (
                <div key="credentialsFields" className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono">Username / Handle</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                        <Mail className="w-4 h-4 text-blue-400" />
                      </span>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. operator_shield"
                        className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-all font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Client Keypass</label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => setMode('forgot')}
                          className="text-[10px] text-slate-500 hover:text-blue-400 font-bold transition-colors uppercase tracking-wider font-mono"
                        >
                          Override?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                        <Lock className="w-4 h-4 text-blue-400" />
                      </span>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-all font-sans"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <motion.div
                  key="forgotField"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono">Secure recovery key / Userhandle</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                      <KeyRound className="w-4 h-4 text-blue-400" />
                    </span>
                    <input
                      type="text"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="e.g. operator@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-all font-sans"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/40 text-white font-bold rounded-xl text-xs shadow-lg shadow-blue-500/10 transition-all flex items-center justify-center gap-2 tracking-wider uppercase font-mono"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span className="font-mono">VALIDATING DATA BLOCK...</span>
                </>
              ) : (
                <>
                  {mode === 'login' && 'AUTHORIZE SHELL'}
                  {mode === 'signup' && 'DEPLOY UNIQUE PROFILE'}
                  {mode === 'forgot' && 'RESET BLOCK PARAMETERS'}
                </>
              )}
            </button>
          </form>

          {/* Toggle triggers */}
          <div className="mt-6 pt-5 border-t border-slate-800/60 text-center text-[11px] text-slate-500 font-medium">
            {mode === 'login' && (
              <p>
                First time deploying node?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-blue-400 font-bold hover:text-blue-300 transition-colors ml-1 uppercase"
                >
                  Create free account
                </button>
              </p>
            )}
            {mode === 'signup' && (
              <p>
                Node already initialized?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-blue-400 font-bold hover:text-blue-300 transition-colors ml-1 uppercase"
                >
                  Sign in here
                </button>
              </p>
            )}
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-blue-400 font-bold hover:text-blue-300 transition-colors uppercase"
              >
                Back to credentials login
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
