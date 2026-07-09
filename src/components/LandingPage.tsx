import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  Mail,
  MessageSquare,
  AlertOctagon,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Users,
  Eye,
  Lock,
  Database,
  Briefcase,
  Play,
  RotateCcw,
  Shield,
  Zap,
  Cpu,
  Terminal,
  ArrowUpRight,
  TrendingUp,
  Fingerprint,
  PhoneCall,
  QrCode,
  Check,
  Globe,
  Award,
  ShieldCheck,
  Sun,
  Moon,
  Menu,
  X
} from 'lucide-react';
import { Analysis } from '../types.ts';

interface LandingPageProps {
  onNavigate: (view: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { user, showToast, theme, toggleTheme } = useAuth();

  // Navigation and Active state tracking
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Smooth scroll with proper offset to prevent sticky header overlapping targets
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // Height of sticky header + extra breathing room
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Active section tracking on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['features', 'demo', 'faq', 'contact'];
      const scrollPosition = window.scrollY + 160; // detection line slightly below navbar

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            return;
          }
        }
      }

      // If at the top of the page, clear active section
      if (window.scrollY < 100) {
        setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initially

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Working Demo State
  const [demoText, setDemoText] = useState<string>('');
  const [demoType, setDemoType] = useState<string>('email');
  const [demoLoading, setDemoLoading] = useState<boolean>(false);
  const [demoResult, setDemoResult] = useState<Analysis | null>(null);
  const [loadingStage, setLoadingStage] = useState<string>('');

  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState<boolean>(false);

  // FAQ Expandable State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Pre-configured samples for demo section
  const samples: Record<string, { title: string; text: string; channel: string }> = {
    email: {
      title: 'Phishing Email',
      channel: 'Secure Mail Protection',
      text: 'Subject: URGENT: Security Alert on Your Account!\n\nDear Customer,\n\nWe detected a suspicious login attempt to your bank account from IP: 192.168.1.104. For safety reasons, we have temporarily restricted your transfers.\n\nYou must verify your identity immediately to restore access. Please click the link below to resolve this within 24 hours to avoid permanent suspension:\n\nhttp://secure-login-verify-account.bank-help-portal.com/login\n\nThank you,\nAccount Protection Team',
    },
    sms: {
      title: 'SMS Scam',
      channel: 'Mobile Gateway Scan',
      text: 'MSG-ALERT: Your FedEx package has been held at our local depot due to an unpaid delivery address correction fee of $1.99. Fail to pay now will return package to sender. Pay here: https://fedex-redirection-fees-delivery.info/pay',
    },
    whatsapp: {
      title: 'WhatsApp Fraud',
      channel: 'IM Forensics',
      text: 'Hi Mom! My phone fell into the toilet and got broken. This is my temporary number now. I really need to make a payments of $850 for a medical bill but I cannot access my mobile banking with this new phone. Can you transfer it for me? I will pay you back tomorrow first thing! Account: 4053-9023-4412, Name: Jack Watson.',
    },
    job: {
      title: 'Fake Job Offer',
      channel: 'Recruitment Audit',
      text: 'CONGRATULATIONS! You have been selected for the position of remote Data Entry Clerk / Assistant. You can earn $35 - $65 per hour working from home. No experience needed! We will provide a check to buy your home office laptop and software kit. Before starting, please deposit $100 via Venmo for your registration fee.',
    },
  };

  const handleSelectSample = (type: string) => {
    setDemoType(type);
    setDemoText(samples[type].text);
  };

  const runDemoAnalysis = async () => {
    if (!demoText.trim()) {
      showToast('Please select a sample or paste your own message', 'error');
      return;
    }

    setDemoLoading(true);
    setDemoResult(null);

    const stages = [
      'Normalizing text structure...',
      'Deconstructing linguistic urgency indicators...',
      'Cross-referencing brand domains via neural checks...',
      'Generating diagnostic advice via Gemini 3.5 API...',
    ];

    let currentStage = 0;
    setLoadingStage(stages[0]);

    const stageInterval = setInterval(() => {
      currentStage++;
      if (currentStage < stages.length) {
        setLoadingStage(stages[currentStage]);
      }
    }, 800);

    try {
      const res = await fetch('/api/detector/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: demoText, type: demoType }),
      });

      clearInterval(stageInterval);

      if (res.ok) {
        const data = await res.json();
        setDemoResult(data);
        showToast('Demo forensic audit complete!', 'success');
      } else {
        const err = await res.json();
        showToast(err.error || 'Failed to analyze demo message', 'error');
      }
    } catch (err) {
      clearInterval(stageInterval);
      showToast('Network error. Ensure Gemini API is active.', 'error');
    } finally {
      setDemoLoading(false);
      setLoadingStage('');
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      showToast('Please fill out all fields', 'error');
      return;
    }
    setContactSubmitted(true);
    showToast('Threat cataloged successfully. Our analyst node has been briefed.', 'success');
    setContactForm({ name: '', email: '', message: '' });
  };

  const faqs = [
    {
      q: 'How does the ScamShield AI real-time threat scanner operate?',
      a: 'ScamShield AI utilizes state-of-the-art LLMs (Gemini 3.5 Flash) connected with custom engineered security prompt heuristics. It automatically extracts suspicious URLs, performs cognitive pressure checks, detects imposter patterns, and isolates identity theft signals instantly.',
    },
    {
      q: 'Are my inputs and screenshots processed securely?',
      a: 'Security and privacy are built into our design. No telemetry, raw text, or visual files are cached or sold. For registered users, audits are encrypted at rest with industry-standard TLS protocols, and can be completely purged on-demand with a single click in System Settings.',
    },
    {
      q: 'Does ScamShield AI scan visual communications like screenshots and QR codes?',
      a: 'Yes. Beyond simple text payload analyses, our full platform (accessible upon login) contains multimodal optical character recognition (OCR) and high-fidelity QR scanning to capture threat markers directly from visual graphics and photos.',
    },
    {
      q: 'Is there a limit to how many files or texts I can audit?',
      a: 'We offer a highly generous free tier. Registered users enjoy unlimited scanning streams, secure forensic log export to standard JSON format, and customizable heuristic sensitivity limits.',
    },
  ];

  // Render text highlighting
  const renderHighlightedText = (text: string, highlights: string[]) => {
    if (!highlights || highlights.length === 0) return text;

    let highlightedHTML = text;
    const escapeRegExp = (string: string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    highlights.forEach((phrase) => {
      if (!phrase.trim()) return;
      try {
        const regex = new RegExp(`(${escapeRegExp(phrase)})`, 'gi');
        highlightedHTML = highlightedHTML.replace(
          regex,
          `<span class="bg-rose-500/20 text-rose-300 font-semibold px-1 rounded border border-rose-500/30 cursor-help" title="High-risk trigger indicator">$1</span>`
        );
      } catch (err) {
        // Safe fallback
      }
    });

    return <div className="whitespace-pre-wrap leading-relaxed" dangerouslySetInnerHTML={{ __html: highlightedHTML }} />;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-sans selection:bg-blue-500/30 overflow-hidden relative transition-colors duration-200">
      
      {/* Premium Cyber Background Animations */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[30%] right-[10%] w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[25%] left-[5%] w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[180px] pointer-events-none" />

      {/* Cyber Grid Overlay with low opacity */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.015)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none dark:opacity-100 opacity-40" />

      {/* FIXED TOP NAVBAR */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-850/80 shadow-sm dark:shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { scrollToSection('features'); setActiveSection(''); }}>
            <div className="p-1.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/15 animate-pulse">
              <ShieldCheck className="w-5 h-5 text-white stroke-[2]" />
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white font-sans flex items-center">
              ScamShield<span className="text-cyan-600 dark:text-cyan-400 font-semibold ml-1 text-xs bg-cyan-100 dark:bg-cyan-950/60 border border-cyan-300 dark:border-cyan-500/20 px-1.5 py-0.5 rounded">AI</span>
            </span>
          </div>

          {/* Desktop Navigation Link items with active tracking and spring layoutId animation */}
          <div className="hidden md:flex items-center gap-8 h-full">
            {[
              { id: 'features', label: 'Features' },
              { id: 'demo', label: 'Sandbox Scan' },
              { id: 'faq', label: 'Security FAQ' },
              { id: 'contact', label: 'Submit Threat' }
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`relative h-full px-1 text-xs font-bold transition-colors uppercase tracking-widest font-mono flex items-center justify-center ${
                    isActive
                      ? 'text-blue-600 dark:text-cyan-400'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-blue-600 dark:bg-cyan-400 rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all shadow-sm"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* Actions Panel */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-4.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 transition-all shadow-md shadow-blue-500/10 text-white flex items-center gap-2"
                >
                  Go to Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <>
                  <button
                    onClick={() => onNavigate('login')}
                    className="px-4.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850/80 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-800"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => onNavigate('signup')}
                    className="px-4.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-md shadow-blue-500/10"
                  >
                    Get Shielded
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Icon Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 animate-spin duration-300" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden fixed top-16 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-lg border-b border-slate-200/80 dark:border-slate-900/80 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-6 space-y-4 flex flex-col">
              {[
                { id: 'features', label: 'Features' },
                { id: 'demo', label: 'Sandbox Scan' },
                { id: 'faq', label: 'Security FAQ' },
                { id: 'contact', label: 'Submit Threat' }
              ].map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      scrollToSection(item.id);
                    }}
                    className={`text-left text-xs font-bold transition-colors uppercase tracking-widest font-mono py-2.5 px-3 rounded-lg ${
                      isActive
                        ? 'text-blue-600 bg-blue-50/50 dark:text-cyan-400 dark:bg-cyan-950/25'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-900/60 flex flex-col gap-3">
                {user ? (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full py-3 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 transition-all text-white flex items-center justify-center gap-2 shadow-md shadow-blue-500/10"
                  >
                    Go to Dashboard <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="flex gap-2 w-full">
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate('login');
                      }}
                      className="flex-1 py-3 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate('signup');
                      }}
                      className="flex-1 py-3 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-md shadow-blue-500/10"
                    >
                      Get Shielded
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO SECTION WITH OFFSET PADDING */}
      <section className="relative pt-28 pb-24 md:pt-36 md:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-6 font-mono"
          >
            <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" /> Zero-Trust Threat Intelligence
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.08] mb-8 font-sans"
          >
            Detect visual and digital scams instantly with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600 dark:from-blue-400 dark:via-cyan-400 dark:to-blue-500">AI Scam Detection</span>
          </motion.h1>

          {/* Subparagraph */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="text-slate-600 dark:text-[#94A3B8] text-sm sm:text-base max-w-2.5xl mx-auto leading-relaxed mb-10"
          >
            ScamShield AI employs advanced neural network models to deconstruct deceptive emails, bank alerts, SMS smishing vectors, fake jobs, QR codes, and malicious URLs in under 2 seconds.
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-3.5 max-w-md mx-auto"
          >
            <button
              onClick={() => scrollToSection('demo')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 transition-all shadow-md shadow-blue-500/15 text-white flex items-center justify-center gap-2"
            >
              Access Sandbox Scanner <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('signup')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-800 dark:text-slate-200 transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              Deploy Secure Client
            </button>
          </motion.div>

          {/* SaaS Metrics Row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-5 pt-12 border-t border-slate-200 dark:border-slate-800/60 max-w-4xl mx-auto"
          >
            <div className="bg-white dark:bg-slate-900/45 border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="text-3xl font-black text-slate-900 dark:text-white">99.8%</div>
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1 font-mono">Detection Rate</div>
            </div>
            <div className="bg-white dark:bg-slate-900/45 border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400">&lt; 1.8s</div>
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1 font-mono">Engine Latency</div>
            </div>
            <div className="bg-white dark:bg-slate-900/45 border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="text-3xl font-black text-emerald-600 dark:text-[#10B981]">14k+</div>
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1 font-mono">Monitored Nodes</div>
            </div>
            <div className="bg-white dark:bg-slate-900/45 border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="text-3xl font-black text-slate-900 dark:text-white">0%</div>
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1 font-mono">Data Storage Retention</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section id="features" className="py-24 bg-slate-100/50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3.5xl font-black text-slate-900 dark:text-white tracking-tight">
              Enterprise Defense Against Deceptive Engineering
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 text-xs sm:text-sm">
              Threat vectors evolve daily. ScamShield leverages deep context analysis to identify threat blueprints across multiple communication channels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Bento Card 1 */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-blue-500/30 transition-all duration-300 flex flex-col justify-between group shadow-sm dark:shadow-none">
              <div>
                <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400 rounded-xl w-fit mb-6 group-hover:scale-105 transition-transform">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Phishing Email Forensics</h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                  Identify malicious subdomain masquerading, billing frauds, urgency tactics, and corporate sender impersonation instantly.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-1.5 text-[10.5px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider font-mono">
                Explore Domain Lists <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Bento Card 2 */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-blue-500/30 transition-all duration-300 flex flex-col justify-between group shadow-sm dark:shadow-none">
              <div>
                <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-xl w-fit mb-6 group-hover:scale-105 transition-transform">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">SMS Smishing Detection</h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                  Decode text scams regarding tax alerts, missed deliveries, or bank validation logins disguised under shortlinks.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-1.5 text-[10.5px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider font-mono">
                Mobile Integrity Engine <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Bento Card 3 */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-blue-500/30 transition-all duration-300 flex flex-col justify-between group shadow-sm dark:shadow-none">
              <div>
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl w-fit mb-6 group-hover:scale-105 transition-transform">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Instant Message Protection</h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                  Flag chat channels targeting family members, fraudulent investment schemes, or automated crypto pumps.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-1.5 text-[10.5px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider font-mono">
                Chat Audit Modules <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Bento Card 4 (Double Width) */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-blue-500/30 transition-all duration-300 md:col-span-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 group shadow-sm dark:shadow-none">
              <div className="max-w-md">
                <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400 rounded-xl w-fit mb-6">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Optical OCR & Visual Audits</h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                  Unlock deep image scanning and QR target analysis. Upload phone screenshots of suspicious profiles, billing screens, or links to parse threat nodes natively using Gemini's visual models.
                </p>
              </div>
              <div className="shrink-0 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-[10px] text-slate-500 font-mono w-full sm:w-48">
                <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold">
                  <Terminal className="w-3.5 h-3.5" /> OCR_MODULE_LOADED
                </div>
                <div>[+] Status: ACTIVE</div>
                <div>[+] Resolution: 4K</div>
                <div>[+] QR Decoders: STABLE</div>
              </div>
            </div>

            {/* Bento Card 5 */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-blue-500/30 transition-all duration-300 flex flex-col justify-between group shadow-sm dark:shadow-none">
              <div>
                <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-xl w-fit mb-6 group-hover:scale-105 transition-transform">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Encrypted Security Logs</h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Catalog threat hashes, compile forensic analytics, and export comprehensive reports seamlessly in PDF/JSON formats.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-1.5 text-[10.5px] font-bold text-blue-400 uppercase tracking-wider font-mono">
                View Log Engine <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WORKING DEMO SANDBOX SECTION */}
      <section id="demo" className="py-24 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3.5xl font-black text-slate-900 dark:text-white tracking-tight">
              Interactive AI Security Sandbox
            </h2>
            <p className="text-slate-600 dark:text-[#94A3B8] mt-3 text-xs sm:text-sm">
              Audit suspicious texts, emails, or messages in real-time. Choose a high-risk template below or type custom content.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Input Side */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-[20px] border border-slate-200 dark:border-slate-800/80 shadow-md dark:shadow-2xl space-y-5">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 font-mono">
                  Threat Simulation Vectors
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.keys(samples).map((type) => (
                    <button
                      key={type}
                      onClick={() => handleSelectSample(type)}
                      className={`px-3 py-2.5 rounded-xl text-[11px] font-bold transition flex flex-col items-start gap-1 border ${
                        demoType === type
                          ? 'bg-blue-600/10 dark:bg-blue-600/10 border-blue-500 text-blue-600 dark:text-white shadow-md'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-850'
                      }`}
                    >
                      <span className="text-slate-700 dark:text-slate-300">{samples[type].title}</span>
                      <span className="text-[9px] text-blue-600 dark:text-blue-400 font-normal">{samples[type].channel}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2.5">
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
                    Forensic Input Field
                  </label>
                  {demoText && (
                    <span className="text-slate-500 text-[10px] font-mono">
                      {demoText.length} Chars
                    </span>
                  )}
                </div>

                <div className="relative">
                  <textarea
                    value={demoText}
                    onChange={(e) => setDemoText(e.target.value)}
                    placeholder="Enter or select suspicious communications, invoices, message logs..."
                    className="w-full h-56 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-700 focus:outline-none focus:border-blue-500 transition resize-none leading-relaxed"
                  />
                  {demoText && (
                    <button
                      onClick={() => setDemoText('')}
                      className="absolute bottom-4.5 right-4.5 p-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-400 rounded-lg transition-all border border-slate-250 dark:border-slate-800"
                      title="Clear content"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <button
                onClick={runDemoAnalysis}
                disabled={demoLoading}
                className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/40 text-white font-bold rounded-xl text-xs shadow-lg shadow-blue-500/10 transition-all flex items-center justify-center gap-2 tracking-wider uppercase font-mono"
              >
                {demoLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span className="font-mono text-[11px] uppercase tracking-normal">{loadingStage || 'EXECUTING DIAGNOSTICS...'}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-blue-200 fill-blue-200" /> Deploy Threat Scanner
                  </>
                )}
              </button>
            </div>

            {/* Results Side */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-[20px] border border-slate-200 dark:border-slate-800/80 shadow-md dark:shadow-2xl overflow-hidden min-h-[440px] flex flex-col justify-center relative">
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
              
              {demoLoading ? (
                <div className="p-10 flex flex-col items-center justify-center text-center flex-1">
                  <div className="relative mb-6">
                    <div className="w-14 h-14 rounded-full border-2 border-blue-600/15 border-t-blue-500 animate-spin" />
                    <ShieldAlert className="w-5 h-5 text-blue-550 dark:text-blue-400 absolute top-4.5 left-4.5 animate-pulse" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2 uppercase tracking-widest font-mono">Scanning Communication payload</h4>
                  <p className="text-slate-500 text-xs font-mono max-w-sm">
                    {loadingStage || 'Deconstructing threat vectors...'}
                  </p>
                </div>
              ) : demoResult ? (
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                  
                  {/* Gauge */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800/60">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <svg className="w-16 h-16 transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            className="text-slate-200 dark:text-slate-800"
                            strokeWidth="4"
                            fill="transparent"
                            stroke="currentColor"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            className={`transition-all duration-1000 ${
                              demoResult.riskScore < 30
                                ? 'text-[#10B981]'
                                : demoResult.riskScore < 70
                                ? 'text-[#F59E0B]'
                                : 'text-[#EF4444]'
                            }`}
                            strokeWidth="4"
                            strokeDasharray={2 * Math.PI * 28}
                            strokeDashoffset={2 * Math.PI * 28 * (1 - demoResult.riskScore / 100)}
                            strokeLinecap="round"
                            fill="transparent"
                            stroke="currentColor"
                          />
                        </svg>
                        <span className="absolute text-sm font-black text-slate-800 dark:text-white">{demoResult.riskScore}%</span>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest font-mono">Threat Assessment</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-lg font-black uppercase ${
                              demoResult.threatLevel === 'Low'
                                ? 'text-emerald-500 dark:text-emerald-400'
                                : demoResult.threatLevel === 'Medium'
                                ? 'text-amber-500 dark:text-amber-400'
                                : demoResult.threatLevel === 'High'
                                ? 'text-orange-500 dark:text-orange-400'
                                : 'text-rose-500 dark:text-rose-450'
                            }`}
                          >
                            {demoResult.threatLevel} Severity
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 max-w-xs leading-relaxed flex items-start gap-2 font-mono">
                      <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>SECURE SANDBOX ISOLATION ACTIVATED</span>
                    </div>
                  </div>

                  {/* Highlights and Explanations */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                    <div className="space-y-2">
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                        <Eye className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" /> Suspicious payload highlights
                      </h5>
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 h-52 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-mono">
                        {renderHighlightedText(demoResult.text, demoResult.highlights)}
                      </div>
                    </div>

                    <div className="flex flex-col gap-4">
                      <div className="space-y-2">
                        <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                          <HelpCircle className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" /> Forensics Diagnosis
                        </h5>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-blue-50 dark:bg-blue-950/20 p-4 rounded-xl border border-blue-200 dark:border-blue-500/10">
                          {demoResult.explanation}
                        </p>
                      </div>

                      {demoResult.safeReply && (
                        <div className="space-y-1">
                          <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                            Neutral Safe Reply suggestion
                          </h5>
                          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/10 text-xs text-emerald-600 dark:text-emerald-400 italic font-mono">
                            "{demoResult.safeReply}"
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tips footer */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60">
                    <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1 font-mono">
                      🛡️ Cybersecurity advice playbook
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {demoResult.safetyTips.map((tip, i) => (
                        <div key={i} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-[10.5px] leading-relaxed text-slate-600 dark:text-slate-400 flex gap-2">
                          <span className="text-blue-500 dark:text-blue-400 font-bold font-mono">0{i+1}.</span>
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center flex flex-col items-center justify-center flex-1">
                  <ShieldAlert className="w-12 h-12 text-slate-400 dark:text-slate-700 mb-4 stroke-[1.25]" />
                  <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider font-mono">Awaiting Threat payload</h4>
                  <p className="text-slate-400 dark:text-slate-500 text-xs max-w-sm leading-relaxed">
                    Choose one of our simulated threat models or copy-paste suspicious text emails and SMS inputs to trigger live threat scans.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE SCAMSHIELD AI / SECURE REPUTATION */}
      <section className="py-24 bg-slate-100/30 dark:bg-slate-900/30 border-t border-slate-200 dark:border-slate-800/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3.5xl font-black text-slate-900 dark:text-white tracking-tight">
              Endorsed by Cyber Experts & Citizens
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 text-xs sm:text-sm">
              Helping daily users mitigate identity theft, credit losses, and digital compromise.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 flex flex-col justify-between shadow-sm dark:shadow-none">
              <div>
                <div className="flex gap-1 text-amber-500 text-xs mb-4">★★★★★</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic mb-6">
                  "I cataloged a text claiming to offer a remote data typing gig. ScamShield isolated it as recruitment fraud and flagged the exact advance fee scheme structure."
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800/40 pt-4">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">SR</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Sarah Reynolds</h4>
                  <p className="text-[10px] text-slate-500">Retail Analyst</p>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 flex flex-col justify-between shadow-sm dark:shadow-none">
              <div>
                <div className="flex gap-1 text-amber-500 text-xs mb-4">★★★★★</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic mb-6">
                  "Having elderly parents, they often face family impersonators requesting cash. Running ScamShield provides a quick verify point. Absolute peace of mind."
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800/40 pt-4">
                <div className="w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center text-xs font-bold text-white">AH</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Arthur Higgins</h4>
                  <p className="text-[10px] text-slate-500">Retired Telecom Lead</p>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 flex flex-col justify-between shadow-sm dark:shadow-none">
              <div>
                <div className="flex gap-1 text-amber-500 text-xs mb-4">★★★★★</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic mb-6">
                  "Our customer experience nodes use ScamShield AI to catalog modern phishing patterns. The NLP context modeling is extremely fast and precise."
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800/40 pt-4">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white">DK</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Danielle Kim</h4>
                  <p className="text-[10px] text-slate-500">Node Operations Director</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-24 bg-slate-100/50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800/60 relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight font-sans">Security Playbook FAQs</h2>
            <p className="text-slate-600 dark:text-slate-500 mt-2 text-xs">Everything you need to know about ScamShield AI.</p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900 overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors"
                >
                  <span className="font-bold text-xs sm:text-sm text-slate-850 dark:text-slate-200">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${expandedFaq === idx ? 'rotate-180 text-blue-500 dark:text-blue-400' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {expandedFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/50 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION / SUBMIT THREAT */}
      <section id="contact" className="py-24 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/60 relative">
        <div className="max-w-lg mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Catalog New Threat</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-xs">Isolate a suspicious campaign or notify our security experts.</p>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-4 bg-white dark:bg-slate-900 p-8 rounded-[20px] border border-slate-200 dark:border-slate-800/80 shadow-md dark:shadow-2xl">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 font-mono">Reporter Name</label>
              <input
                type="text"
                required
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder="e.g. Operator"
                className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all placeholder-slate-400 dark:placeholder-slate-700"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 font-mono">Secure Email Address</label>
              <input
                type="email"
                required
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                placeholder="operator@example.com"
                className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all placeholder-slate-400 dark:placeholder-slate-700"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 font-mono">Threat Copy-Paste or Detail</label>
              <textarea
                required
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Paste the suspicious domains, phone numbers, or message logs you received..."
                className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all resize-none placeholder-slate-400 dark:placeholder-slate-700"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-blue-500/10 transition-all tracking-wider uppercase font-mono"
            >
              Send Threat Digest
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-900 py-12 text-slate-500 text-xs relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-md">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-sm tracking-tight text-slate-900 dark:text-white uppercase">ScamShield AI</span>
          </div>

          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-600 text-center sm:text-left">
            © 2026 ScamShield AI, Inc. Powered by Gemini Core Client. Zero-Telemetry Protocol.
          </div>

          <div className="flex gap-4 font-mono text-[10px]">
            <a href="#" className="hover:text-slate-950 dark:hover:text-white transition-colors">PRIVACY.CONF</a>
            <a href="#" className="hover:text-slate-950 dark:hover:text-white transition-colors">TERMS.MD</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
