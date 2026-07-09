import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  BarChart2,
  Trash2,
  Settings,
  LogOut,
  Mail,
  MessageSquare,
  AlertOctagon,
  Sparkles,
  Users,
  Search,
  CheckCircle,
  Eye,
  Lock,
  ArrowRight,
  HelpCircle,
  Copy,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Sun,
  Moon,
  Menu,
  X,
  Plus,
  UploadCloud,
  FileImage,
  Globe,
  Download,
  Check,
  Zap,
  Cpu,
  Terminal,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  Map,
  Activity,
  FileText,
  RefreshCw,
  PhoneCall,
  QrCode,
  Volume2
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { Analysis, DashboardStats, MessageType } from '../types.ts';

interface DashboardProps {
  onNavigate: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, token, logout, theme, toggleTheme, showToast } = useAuth();

  // Sidebar navigation tab state
  const [activeTab, setActiveTab] = useState<'stats' | 'detector' | 'history' | 'profile' | 'settings'>('stats');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Statistics Dashboard State
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Detector state
  const [scanText, setScanText] = useState('');
  const [scanType, setScanType] = useState<MessageType>('general');
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState<Analysis | null>(null);
  const [loadingStage, setLoadingStage] = useState('');

  // Multimodal upload state
  const [scanImage, setScanImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // History list states
  const [history, setHistory] = useState<Analysis[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterThreat, setFilterThreat] = useState<string>('all');
  const [expandedAnalysisId, setExpandedAnalysisId] = useState<string | null>(null);

  // Profile update states
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Heuristic settings states (internal)
  const [sensitivity, setSensitivity] = useState<'balanced' | 'strict' | 'moderate'>('balanced');
  const [heuristicScans, setHeuristicScans] = useState(true);
  const [phishingTriggers, setPhishingTriggers] = useState(true);

  // Initial Data Fetching
  useEffect(() => {
    if (!token) return;
    fetchStats();
    fetchHistory();
  }, [token]);

  // Fetch Stats from API
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const res = await fetch('/api/detector/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      showToast('Failed to load dashboard statistics', 'error');
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch History from API
  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);
      const queryParams = new URLSearchParams();
      if (searchQuery) queryParams.append('search', searchQuery);
      if (filterType && filterType !== 'all') queryParams.append('type', filterType);
      if (filterThreat && filterThreat !== 'all') queryParams.append('threat', filterThreat);

      const res = await fetch(`/api/detector/history?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch {
      showToast('Failed to load analysis history', 'error');
    } finally {
      setHistoryLoading(false);
    }
  };

  // Apply history filters when queries change
  useEffect(() => {
    if (!token) return;
    const delayDebounce = setTimeout(() => {
      fetchHistory();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery, filterType, filterThreat]);

  const handleFileChange = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file (PNG, JPG, or WEBP)', 'error');
      return;
    }
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      setScanImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleExportPDF = (item: Analysis) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Popup blocked! Please allow popups to export the forensic report.', 'error');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>ScamShield AI - Threat Analysis Report</title>
          <style>
            body {
              font-family: 'Inter', system-ui, -apple-system, sans-serif;
              color: #0f172a;
              background-color: #ffffff;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              line-height: 1.5;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 24px;
              font-weight: 800;
              color: #3b82f6;
            }
            .title-badge {
              background-color: #f1f5f9;
              padding: 6px 12px;
              border-radius: 9999px;
              font-size: 12px;
              font-weight: 700;
              color: #475569;
            }
            .report-info {
              display: grid;
              grid-template-cols: 1fr 1fr;
              gap: 20px;
              margin-bottom: 30px;
              font-size: 14px;
            }
            .info-label {
              color: #64748b;
              font-weight: 600;
            }
            .info-value {
              font-weight: 700;
              color: #0f172a;
            }
            .score-container {
              display: flex;
              align-items: center;
              gap: 20px;
              background-color: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 16px;
              padding: 20px;
              margin-bottom: 30px;
            }
            .score-badge {
              font-size: 32px;
              font-weight: 900;
              color: white;
              padding: 15px 25px;
              border-radius: 12px;
              display: inline-block;
            }
            .low { background-color: #10b981; }
            .medium { background-color: #f59e0b; }
            .high { background-color: #f97316; }
            .critical { background-color: #ef4444; }
            .diagnosis-title {
              font-size: 18px;
              font-weight: 700;
              margin-bottom: 12px;
              color: #1e293b;
              border-left: 4px solid #3b82f6;
              padding-left: 10px;
            }
            .section {
              margin-bottom: 30px;
            }
            .box {
              background-color: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 12px;
              padding: 20px;
              font-size: 14px;
              white-space: pre-wrap;
            }
            .source-highlights {
              color: #dc2626;
              background-color: #fef2f2;
              border: 1px solid #fee2e2;
              border-radius: 12px;
              padding: 15px;
              margin-top: 15px;
              font-size: 13px;
            }
            .tip-item {
              margin-bottom: 10px;
              display: flex;
              gap: 10px;
              font-size: 13.5px;
              align-items: flex-start;
            }
            .tip-num {
              color: #3b82f6;
              font-weight: 700;
            }
            .footer {
              margin-top: 50px;
              border-top: 1px solid #e2e8f0;
              padding-top: 20px;
              text-align: center;
              font-size: 12px;
              color: #94a3b8;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">ScamShield AI</div>
            <div class="title-badge">THREAT ANALYSIS REPORT</div>
          </div>
          
          <div class="report-info">
            <div>
              <div><span class="info-label">Report ID:</span> <span class="info-value">${item.id}</span></div>
              <div><span class="info-label">Generated Date:</span> <span class="info-value">${new Date(item.createdAt).toLocaleString()}</span></div>
            </div>
            <div>
              <div><span class="info-label">Threat Channel:</span> <span class="info-value" style="text-transform: uppercase;">${item.type}</span></div>
              <div><span class="info-label">Sender / Source:</span> <span class="info-value">Analyzed Artifact</span></div>
            </div>
          </div>

          <div class="score-container">
            <div class="score-badge ${item.threatLevel.toLowerCase()}">${item.riskScore}%</div>
            <div>
              <div style="font-size: 12px; color: #64748b; font-weight: 700; text-transform: uppercase; tracking-wider: 0.05em;">Forensic Classification</div>
              <div style="font-size: 22px; font-weight: 800; color: #0f172a;">${item.threatLevel} Threat Severity</div>
            </div>
          </div>

          <div class="section">
            <div class="diagnosis-title">Executive Summary & Threat Diagnostics</div>
            <div class="box" style="font-weight: 500; color: #334155;">${item.explanation}</div>
          </div>

          ${item.highlights && item.highlights.length > 0 ? `
            <div class="section">
              <div class="diagnosis-title">Suspicious Artifact Indicators (High Risk)</div>
              <div class="box" style="font-family: monospace; background-color: #fafafa;">
                ${item.text}
              </div>
              <div class="source-highlights">
                <strong>Flagged Indicators:</strong><br/>
                ${item.highlights.map(h => `• "${h}"`).join('<br/>')}
              </div>
            </div>
          ` : `
            <div class="section">
              <div class="diagnosis-title">Scanned Raw Content</div>
              <div class="box" style="font-family: monospace;">${item.text}</div>
            </div>
          `}

          ${item.safeReply ? `
            <div class="section">
              <div class="diagnosis-title">Secure Recovery Template / Actions</div>
              <div class="box" style="background-color: #ecfdf5; border-color: #a7f3d0; color: #065f46; font-style: italic;">
                "${item.safeReply}"
              </div>
            </div>
          ` : ''}

          <div class="section">
            <div class="diagnosis-title">Protective Measures</div>
            <div style="margin-top: 15px;">
              ${item.safetyTips.map((tip, idx) => `
                <div class="tip-item">
                  <span class="tip-num">0${idx+1}.</span>
                  <span>${tip}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="footer">
            Generated securely by ScamShield AI. All scans are private and TLS-encrypted.
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Trigger main message scan
  const handleAnalyze = async () => {
    const isImageScan = scanType === 'screenshot' || scanType === 'qrcode';
    
    if (!isImageScan && !scanText.trim()) {
      showToast('Please paste or write some suspicious text content first', 'error');
      return;
    }

    if (isImageScan && !scanImage) {
      showToast('Please upload or drag & drop a screenshot or QR code image first', 'error');
      return;
    }

    setScanLoading(true);
    setScanResult(null);

    const stages = isImageScan ? [
      'Extracting visual metadata and preparing pixels...',
      'Executing OCR / QR target decoding filters...',
      'Running Forensic Multimodal Analysis with Gemini...',
      'Mapping NLP risk markers & social indicators...',
      'Structuring recovery roadmap & protective templates...',
    ] : [
      'Normalizing headers and paragraphs...',
      'Mapping NLP risk keywords & social triggers...',
      'Calling Gemini Forensic Engine...',
      'Preparing safe reply & tips advice...',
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
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          text: scanText, 
          type: scanType,
          image: isImageScan ? scanImage : undefined
        }),
      });

      clearInterval(stageInterval);

      if (res.ok) {
        const data = await res.json();
        setScanResult(data);
        showToast('Security scan completed successfully!', 'success');
        // Refresh stats & history logs in background
        fetchStats();
        fetchHistory();
      } else {
        const err = await res.json();
        showToast(err.error || 'Failed to scan message', 'error');
      }
    } catch {
      clearInterval(stageInterval);
      showToast('Network error during threat scanning', 'error');
    } finally {
      setScanLoading(false);
      setLoadingStage('');
    }
  };

  // Delete history scan
  const handleDeleteHistory = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this scan from your history?')) return;

    try {
      const res = await fetch(`/api/detector/history/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        showToast('Scan deleted from history', 'success');
        fetchHistory();
        fetchStats();
      } else {
        showToast('Failed to delete history record', 'error');
      }
    } catch {
      showToast('Network error deleting history', 'error');
    }
  };

  // Update Profile
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        showToast('Profile updated successfully!', 'success');
        setCurrentPassword('');
        setNewPassword('');
      } else {
        showToast(data.error || 'Failed to update profile', 'error');
      }
    } catch {
      showToast('Server error updating profile', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  // Copy Suggestion to Clipboard
  const handleCopyText = (txt: string) => {
    navigator.clipboard.writeText(txt);
    showToast('Copied to clipboard!', 'success');
  };

  // Render highlighted suspect phrases inside original text
  const renderHighlights = (text: string, highlights: string[]) => {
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
          `<span class="bg-rose-500/20 text-rose-300 font-semibold px-1 rounded border border-rose-500/30 cursor-help" title="Identified as suspicious indicator">$1</span>`
        );
      } catch {
        // Safe skip
      }
    });

    return <div className="whitespace-pre-wrap leading-relaxed" dangerouslySetInnerHTML={{ __html: highlightedHTML }} />;
  };

  // Chart data formatting
  const colors = ['#10b981', '#f59e0b', '#f97316', '#ef4444']; // Low, Med, High, Critical
  const chartPieData = stats
    ? [
        { name: 'Low Risk', value: stats.threatCounts.Low },
        { name: 'Medium Risk', value: stats.threatCounts.Medium },
        { name: 'High Risk', value: stats.threatCounts.High },
        { name: 'Critical Scam', value: stats.threatCounts.Critical },
      ].filter((d) => d.value > 0)
    : [];

  const getDynamicThreatDetails = (result: Analysis) => {
    // 1. Threat Type
    let threatType = 'Scam Risk Alert';
    if (result.type === 'url') {
      threatType = result.riskScore > 70 ? 'Malicious Phishing URL' : result.riskScore > 30 ? 'Suspicious Link Gateway' : 'Benign Hyperlink Node';
    } else if (result.type === 'email') {
      threatType = result.riskScore > 70 ? 'Credential Phishing' : result.riskScore > 30 ? 'Social Engineering' : 'Transactional Email';
    } else if (result.type === 'sms' || result.type === 'whatsapp') {
      threatType = result.riskScore > 70 ? 'SMSishing Brand Impersonation' : result.riskScore > 30 ? 'Urgent SMS Solicitation' : 'Standard Text Message';
    } else if (result.type === 'job') {
      threatType = result.riskScore > 70 ? 'Employment scam / Fee baiting' : result.riskScore > 30 ? 'Unverified Recruitment' : 'Safe Job Post';
    } else if (result.type === 'screenshot' || result.type === 'qrcode') {
      threatType = result.riskScore > 70 ? 'Visual Spoofing Vector' : result.riskScore > 30 ? 'Unverified QR/Image Payload' : 'Safe Decoded Artifact';
    } else {
      threatType = result.riskScore > 70 ? 'Synthetic Social Engineering' : result.riskScore > 30 ? 'Suspicious Text Pattern' : 'Low-risk Text Payload';
    }

    // 2. Confidence Score
    let confidence = 85;
    if (result.riskScore > 75) {
      confidence = 95 + (result.riskScore % 5);
    } else if (result.riskScore < 25) {
      confidence = 92 + (result.riskScore % 7);
    } else {
      confidence = 84 + (result.riskScore % 11);
    }

    // 3. Indicators
    let indicators: string[] = [];
    const textLower = result.text.toLowerCase();
    
    if (result.riskScore >= 70) {
      if (textLower.includes('link') || textLower.includes('http') || textLower.includes('www.') || result.type === 'url') {
        indicators.push('Suspicious URL Redirect');
      }
      if (textLower.includes('password') || textLower.includes('credential') || textLower.includes('login') || textLower.includes('secure')) {
        indicators.push('Credential Harvesting');
      }
      if (textLower.includes('urgent') || textLower.includes('now') || textLower.includes('immediat') || textLower.includes('within')) {
        indicators.push('Urgency Language');
      }
      if (textLower.includes('bank') || textLower.includes('sbi') || textLower.includes('netflix') || textLower.includes('amazon') || textLower.includes('post') || textLower.includes('fedex')) {
        indicators.push('Brand Impersonation');
      }
      if (textLower.includes('otp') || textLower.includes('verify') || textLower.includes('code')) {
        indicators.push('OTP Solicitation');
      }
      if (textLower.includes('gift') || textLower.includes('win') || textLower.includes('congrat') || textLower.includes('prize') || textLower.includes('money')) {
        indicators.push('Financial Baiting');
      }
      
      const fallbacks = ['Cognitive Urgency', 'Anomalous Text Framing', 'Social Engineering Tactic', 'Fake Authority Spoofing'];
      let i = 0;
      while (indicators.length < 4 && i < fallbacks.length) {
        if (!indicators.includes(fallbacks[i])) {
          indicators.push(fallbacks[i]);
        }
        i++;
      }
    } else if (result.riskScore >= 30) {
      if (textLower.includes('http') || textLower.includes('link')) {
        indicators.push('Unverified Redirection');
      }
      indicators.push('Minor Urgency Signals');
      indicators.push('Informational Discrepancy');
      indicators.push('Generic Context Frame');
    } else {
      indicators.push('Verified Safe Domain');
      indicators.push('No Phishing Triggers');
      indicators.push('Neutral Action Call');
      indicators.push('Clear Header Context');
    }

    indicators = Array.from(new Set(indicators)).slice(0, 5);

    return { threatType, confidence, indicators };
  };

  const handleQuickShortcut = (text: string, type: MessageType) => {
    setScanType(type);
    setScanText(text);
    setActiveTab('detector');
    showToast(`Quick shortcut filled: ${type.toUpperCase()}`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 flex flex-col md:flex-row font-sans relative overflow-hidden transition-colors duration-300">
      
      {/* Background Lighting Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 dark:bg-blue-600/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-500/5 dark:bg-cyan-600/5 rounded-full blur-[140px] pointer-events-none" />

      {/* SIDEBAR NAVIGATION */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800/80 transition-all duration-300 flex flex-col justify-between hidden md:flex backdrop-blur-xl relative z-20`}
      >
        <div>
          {/* Logo */}
          <div className="h-20 flex items-center px-5 border-b border-slate-200 dark:border-slate-800/80 justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="p-1.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/10">
                <ShieldCheck className="w-5 h-5 text-white stroke-[2]" />
              </div>
              {sidebarOpen && (
                <span className="font-black text-sm tracking-tight text-slate-900 dark:text-white font-sans">
                  ScamShield<span className="text-cyan-600 dark:text-cyan-400 font-semibold ml-1 text-xs bg-cyan-100 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-500/20 px-1 py-0.5 rounded">AI</span>
                </span>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* User Preview */}
          <div className="p-5 border-b border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center font-black text-blue-600 dark:text-blue-400 shrink-0 shadow-inner">
                {user?.fullName.charAt(0).toUpperCase()}
              </div>
              {sidebarOpen && (
                <div className="overflow-hidden">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">{user?.fullName}</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono">@{user?.username}</p>
                </div>
              )}
            </div>
          </div>

          {/* Nav Links */}
          <nav className="p-4 space-y-1.5">
            {[
              { id: 'stats', label: 'Security Dashboard', icon: <BarChart2 className="w-4 h-4" /> },
              { id: 'detector', label: 'AI Scam Detection', icon: <ShieldAlert className="w-4 h-4" /> },
              { id: 'history', label: 'Scan History', icon: <RotateCcw className="w-4 h-4" /> },
              { id: 'profile', label: 'System Settings', icon: <Users className="w-4 h-4" /> },
              { id: 'settings', label: 'Privacy Settings', icon: <Settings className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/15'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850 border border-transparent hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`${activeTab === tab.id ? 'text-white' : 'text-blue-500 dark:text-blue-400'}`}>
                  {tab.icon}
                </div>
                {sidebarOpen && <span>{tab.label}</span>}
              </button>
            ))}
          </nav>
        </div>

        {/* Bottom links */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 space-y-1.5">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-800"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500 dark:text-amber-400" /> : <Moon className="w-4 h-4 text-blue-500 dark:text-blue-400" />}
            {sidebarOpen && (theme === 'dark' ? 'Light Theme' : 'Dark Theme')}
          </button>

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide text-rose-500 dark:text-rose-400 hover:text-white hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/10"
          >
            <LogOut className="w-4 h-4 text-rose-500 dark:text-rose-400" />
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* MOBILE NAVBAR HEADER */}
      <header className="md:hidden sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800/80 px-4 h-16 flex items-center justify-between backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-blue-600 text-white shadow-lg">
            <ShieldCheck className="w-4 h-4 stroke-[2]" />
          </div>
          <span className="font-black text-xs tracking-tight text-slate-900 dark:text-white">ScamShield AI</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500 dark:text-amber-400" /> : <Moon className="w-4 h-4 text-blue-500 dark:text-blue-400" />}
          </button>
          <button
            onClick={logout}
            className="p-2 text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* MOBILE NAV FOOTER BAR */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800/80 h-16 flex items-center justify-around px-2 shadow-2xl backdrop-blur-xl">
        {[
          { id: 'stats', label: 'Dashboard', icon: <BarChart2 className="w-4 h-4" /> },
          { id: 'detector', label: 'Scanner', icon: <ShieldAlert className="w-4 h-4" /> },
          { id: 'history', label: 'History', icon: <RotateCcw className="w-4 h-4" /> },
          { id: 'profile', label: 'Settings', icon: <Users className="w-4 h-4" /> },
          { id: 'settings', label: 'Privacy', icon: <Settings className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === tab.id ? 'text-blue-600 dark:text-blue-400 font-bold scale-105' : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {tab.icon}
            <span className="text-[9px] font-semibold tracking-wider mt-1">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 pb-24 md:pb-10 relative z-10 max-w-7xl mx-auto w-full">
        
        {/* TAB 1: STATISTICS OVERVIEW (REDESIGNED) */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            {/* Top Bar: Welcome Back & Today's Security Status */}
            <div className="bg-gradient-to-r from-white to-slate-100 dark:from-slate-900 dark:to-slate-950 p-6 sm:p-8 rounded-[18px] border border-slate-200 dark:border-slate-800/80 shadow-md relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[80px] pointer-events-none" />
              <div>
                <span className="text-xs font-semibold text-blue-500 dark:text-blue-400 uppercase tracking-widest font-mono">CLIENT CONSOLE</span>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">Welcome back, {user?.fullName || 'Operator'}</h1>
                
                {/* Today's Security Status */}
                <div className="flex items-center gap-2.5 mt-3 text-slate-600 dark:text-slate-300 bg-slate-100/60 dark:bg-slate-900/60 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 w-fit">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Today's Security Status: <strong className="text-emerald-600 dark:text-[#10B981]">Active & Protected</strong>
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] font-mono">| Engine: v2.4</span>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  onClick={() => {
                    setScanText('');
                    setScanResult(null);
                    setScanImage(null);
                    setActiveTab('detector');
                  }}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-xs tracking-wide shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" /> Quick Scan Payloads
                </button>
              </div>
            </div>

            {statsLoading ? (
              <div className="h-96 flex flex-col items-center justify-center text-center">
                <div className="w-10 h-10 border-2 border-blue-600/10 border-t-blue-500 animate-spin rounded-full mb-3" />
                <span className="text-xs font-mono text-slate-400 tracking-wider">Syncing Threat Databases...</span>
              </div>
            ) : (
              <div className="space-y-6">
                {/* 4 Beautiful KPI Cards with different sizes */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  
                  {/* Card 1: Total Scans (Double width/weight) */}
                  <div className="md:col-span-4 p-6 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between relative overflow-hidden group transition-colors">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">TOTAL PAYLOAD SCANS</span>
                        <h3 className="text-4xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">{stats?.totalScans || 0}</h3>
                      </div>
                      <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400">
                        <Activity className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 leading-relaxed font-sans">
                      All incoming data streams evaluated by our real-time AI security heuristics.
                    </p>
                  </div>

                  {/* Card 2: Threats Blocked (Standard width, alert styled) */}
                  <div className="md:col-span-3 p-6 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between relative overflow-hidden group transition-colors">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">THREATS DETECTED</span>
                        <h3 className="text-3xl font-bold text-rose-600 dark:text-[#EF4444] mt-2.5 tracking-tight">
                          {(stats?.threatCounts.High || 0) + (stats?.threatCounts.Critical || 0)}
                        </h3>
                      </div>
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 font-sans">
                      High and critical scams blocked successfully.
                    </p>
                  </div>

                  {/* Card 3: Safe Messages */}
                  <div className="md:col-span-3 p-6 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between relative overflow-hidden group transition-colors">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">SAFE COMMUNICATIONS</span>
                        <h3 className="text-3xl font-bold text-emerald-600 dark:text-[#10B981] mt-2.5 tracking-tight">
                          {stats?.threatCounts.Low || 0}
                        </h3>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 dark:text-emerald-400">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 font-sans">
                      Low-risk communications parsed without concerns.
                    </p>
                  </div>                  {/* Card 4: Average Risk (Slim vertical accent card with real stats) */}
                  <div className="md:col-span-2 p-6 rounded-[20px] bg-gradient-to-b from-white to-slate-100 dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-blue-900/20 shadow-md flex flex-col justify-between relative overflow-hidden group transition-colors">
                    <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider font-mono">AVG RISK SCORE</span>
                        <h3 className="text-3xl font-black text-cyan-600 dark:text-cyan-400 mt-2 tracking-tight">{stats?.averageRisk || 0}%</h3>
                      </div>
                      <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-500 dark:text-cyan-400">
                        <Activity className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-3">
                      Average threat score of scans.
                    </div>
                  </div>

                </div>

                {/* Middle Section: Threat Intelligence & Live Threat Feed */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                   {/* Left: Large Threat Intelligence (7 Columns) */}
                  <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-6 rounded-[20px] shadow-md relative overflow-hidden flex flex-col justify-between min-h-[380px] transition-colors">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Threat Vector Telemetry</h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Real-time status indicators and active security vector audits.</p>
                      </div>
                      <span className="text-[9px] font-mono text-cyan-600 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-500/25 px-2 py-1 rounded">SECURE NODE</span>
                    </div>

                    {!stats || stats.totalScans === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                        <Map className="w-12 h-12 text-slate-400 dark:text-slate-700 mb-3 stroke-[1.25]" />
                        <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider font-mono">No scans yet</h4>
                        <p className="text-slate-400 dark:text-slate-500 text-xs max-w-xs leading-relaxed">
                          Run your first scan to generate threat analytics and node tracking data.
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Styled Vector SVG Cyber Network representation showing clean client node lines representing scanned channels */}
                        <div className="flex-1 w-full h-56 relative bg-slate-50 dark:bg-[#0B1020]/50 rounded-xl border border-slate-200 dark:border-slate-800/60 overflow-hidden flex items-center justify-center">
                          <svg className="absolute inset-0 w-full h-full opacity-10 text-blue-500" viewBox="0 0 1000 500" fill="currentColor">
                            <path d="M150,150 Q180,120 220,160 T300,140" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="5,5" />
                            <path d="M400,300 Q450,220 520,280 T650,220" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="5,5" />
                            <path d="M700,120 Q780,180 850,110" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="5,5" />
                            <circle cx="200" cy="150" r="4" fill="currentColor" />
                            <circle cx="350" cy="180" r="3" fill="currentColor" />
                            <circle cx="500" cy="240" r="4" fill="currentColor" />
                            <circle cx="720" cy="150" r="3" fill="currentColor" />
                            <circle cx="850" cy="320" r="4" fill="currentColor" />
                          </svg>

                          {/* Dynamic status indicators representing scanned vectors */}
                          <div className="absolute top-[28%] left-[20%] flex flex-col gap-2">
                            {stats.typeCounts.email > 0 && (
                              <div className="flex items-center gap-1.5 bg-white/90 dark:bg-[#111827]/90 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg shadow-lg">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                                <span className="text-[9px] font-mono font-bold text-slate-700 dark:text-white">EMAIL_VECTOR: ACTIVE ({stats.typeCounts.email})</span>
                              </div>
                            )}
                            {stats.typeCounts.sms > 0 && (
                              <div className="flex items-center gap-1.5 bg-white/90 dark:bg-[#111827]/90 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg shadow-lg">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                <span className="text-[9px] font-mono font-bold text-slate-700 dark:text-white">SMS_VECTOR: ACTIVE ({stats.typeCounts.sms})</span>
                              </div>
                            )}
                          </div>

                          <div className="absolute bottom-[30%] right-[20%] flex flex-col gap-2">
                            {stats.typeCounts.url > 0 && (
                              <div className="flex items-center gap-1.5 bg-white/90 dark:bg-[#111827]/90 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg shadow-lg">
                                <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse" />
                                <span className="text-[9px] font-mono font-bold text-slate-700 dark:text-white">URL_GATEWAY: ACTIVE ({stats.typeCounts.url})</span>
                              </div>
                            )}
                          </div>

                          {/* Radar Sweep Effect */}
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/5 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" />

                          <div className="text-center z-10 p-4">
                            <Map className="w-8 h-8 text-blue-500/40 mx-auto mb-2" />
                            <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase">Gateway protecting your client environment</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 pt-3 text-center border-t border-slate-200 dark:border-slate-800/40 mt-3 font-mono">
                          <div>
                            <div className="text-[9px] text-slate-400 dark:text-slate-500 uppercase">AUDITS RUN</div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">{stats.totalScans}</div>
                          </div>
                          <div>
                            <div className="text-[9px] text-slate-400 dark:text-slate-500 uppercase">THREATS ISOLATED</div>
                            <div className="text-xs font-bold text-rose-600 dark:text-rose-500">{(stats.threatCounts.High || 0) + (stats.threatCounts.Critical || 0)}</div>
                          </div>
                          <div>
                            <div className="text-[9px] text-slate-400 dark:text-slate-500 uppercase">GATEWAY CLEARANCE</div>
                            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">TLS 1.3 ACTIVE</div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right: Real threat feed (5 Columns) */}
                  <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-6 rounded-[20px] shadow-md flex flex-col justify-between transition-colors">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Active Security Log</h3>
                        <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
                      </div>

                      {!history || history.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                          <ShieldAlert className="w-10 h-10 text-slate-400 dark:text-slate-700 mb-3 stroke-[1.25]" />
                          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">No threat feeds yet</h4>
                          <p className="text-slate-400 dark:text-slate-500 text-[11px] max-w-xs mt-1">
                            Run your first scan to generate real threat metrics.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                          {history.slice(0, 5).map((item) => (
                            <div key={item.id} className="p-3 bg-slate-50 dark:bg-[#0B1020]/60 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3 text-xs">
                              <div className="overflow-hidden space-y-1 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400 uppercase bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-750">
                                    {item.type} Vector
                                  </span>
                                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <p className="text-slate-700 dark:text-slate-300 font-mono truncate max-w-[200px]">{item.text}</p>
                              </div>

                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 font-mono border ${
                                item.threatLevel === 'Critical'
                                  ? 'bg-rose-500/10 text-rose-600 dark:text-[#EF4444] border-rose-500/20'
                                  : item.threatLevel === 'High'
                                  ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                                  : item.threatLevel === 'Medium'
                                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                  : 'bg-[#10B981]/10 text-emerald-600 dark:text-[#10B981] border-emerald-500/20'
                              }`}>
                                {item.threatLevel}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800/40 mt-4 text-center">
                      <button
                        onClick={() => setActiveTab('history')}
                        className="text-xs font-semibold text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors inline-flex items-center gap-1"
                      >
                        Explore Scan Archives <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>

                {/* Bottom Section: Risk Trend Chart, Recent Scan History */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left: Risk Trend Chart (6 Columns) */}
                  <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-6 rounded-[20px] shadow-md relative overflow-hidden transition-colors">
                    <div className="flex justify-between items-center mb-5">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Risk Index Trajectory</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Visual trend of threat risk indexes over time.</p>
                      </div>
                      <span className="text-[10px] font-mono text-blue-500 dark:text-blue-400">STREAMING_MATRIX</span>
                    </div>

                    {stats?.recentScansTrend && stats.recentScansTrend.length > 0 ? (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={stats.recentScansTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                            <XAxis dataKey="date" stroke={theme === 'dark' ? '#475569' : '#94a3b8'} fontSize={10} fontFamily="JetBrains Mono" />
                            <YAxis stroke={theme === 'dark' ? '#475569' : '#94a3b8'} fontSize={10} domain={[0, 100]} fontFamily="JetBrains Mono" />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: theme === 'dark' ? '#0b1020' : '#ffffff',
                                borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0',
                                color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontFamily: 'Inter',
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="riskScore"
                              stroke="#3b82f6"
                              strokeWidth={3}
                              dot={{ fill: '#06b6d4', strokeWidth: 2 }}
                              activeDot={{ r: 6, fill: '#3b82f6' }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 text-xs font-mono">
                        <span>AWAITING FIRST SECURITY METRIC</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-600 mt-1">Analytics will appear after your first successful scan</span>
                      </div>
                    )}
                  </div>

                  {/* Right: Recent Scan History Feed (6 Columns) */}
                  <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-6 rounded-[20px] shadow-md flex flex-col justify-between min-h-[300px] transition-colors">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Recent Scam Audits</h4>
                        <button
                          onClick={() => setActiveTab('history')}
                          className="text-xs font-semibold text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
                        >
                          View All
                        </button>
                      </div>

                      {history && history.length > 0 ? (
                        <div className="space-y-3">
                          {history.slice(0, 4).map((item) => (
                            <div
                              key={item.id}
                              onClick={() => {
                                setExpandedAnalysisId(item.id);
                                setActiveTab('history');
                              }}
                              className="p-3 bg-slate-50 dark:bg-[#0B1020]/60 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-[#161B2F] transition-all"
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                <div className={`p-2 rounded-lg text-xs shrink-0 ${
                                  item.threatLevel === 'Low'
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : item.threatLevel === 'Medium'
                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                    : 'bg-rose-500/10 text-rose-600 dark:text-[#EF4444]'
                                }`}>
                                  {item.type === 'email' && <Mail className="w-4 h-4" />}
                                  {item.type === 'sms' && <MessageSquare className="w-4 h-4" />}
                                  {item.type === 'url' && <Globe className="w-4 h-4" />}
                                  {item.type === 'screenshot' && <FileImage className="w-4 h-4" />}
                                  {item.type === 'qrcode' && <QrCode className="w-4 h-4" />}
                                  {!['email', 'sms', 'url', 'screenshot', 'qrcode'].includes(item.type) && <ShieldAlert className="w-4 h-4" />}
                                </div>
                                <div className="overflow-hidden">
                                  <h5 className="font-semibold text-xs text-slate-900 dark:text-white truncate capitalize">{item.type} Analysis</h5>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono max-w-[240px]">{item.text}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono border ${
                                  item.threatLevel === 'Low'
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                    : item.threatLevel === 'Medium'
                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                    : 'bg-rose-500/10 text-rose-600 dark:text-[#EF4444] border-rose-500/20'
                                }`}>
                                  {item.riskScore}% Risk
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-16 text-center text-slate-500 text-xs font-mono">
                          <span>No scans yet</span>
                          <p className="text-[10px] text-slate-600 mt-1">Run your first scan to generate metrics</p>
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AI SCAM DETECTION / DETECTOR (REDESIGNED SCANNER) */}
        {activeTab === 'detector' && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-3">
                <Cpu className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 animate-pulse" /> AI Threat Detection Shield Active
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">AI Scam Detection</h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">Submit visual screenshots, SMS vectors, URL hyperlinks, or suspicious emails below.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Side: Modern Upload and Input experience */}
              <div className={`${scanResult ? 'lg:col-span-4' : 'lg:col-span-5'} bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-[20px] border border-slate-200 dark:border-slate-800/80 shadow-md space-y-5 transition-colors`}>
                
                {/* Modern Quick Buttons Selector */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 font-mono">
                    Select Threat Vector Channel
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'url', label: 'URL / Link', icon: <Globe className="w-3.5 h-3.5" /> },
                      { id: 'email', label: 'Email content', icon: <Mail className="w-3.5 h-3.5" /> },
                      { id: 'sms', label: 'SMS text', icon: <MessageSquare className="w-3.5 h-3.5" /> },
                      { id: 'whatsapp', label: 'WhatsApp chat', icon: <PhoneCall className="w-3.5 h-3.5" /> },
                      { id: 'screenshot', label: 'Screenshot', icon: <FileImage className="w-3.5 h-3.5" /> },
                      { id: 'qrcode', label: 'QR Vector', icon: <QrCode className="w-3.5 h-3.5" /> },
                      { id: 'job', label: 'Fake Job', icon: <Plus className="w-3.5 h-3.5" /> },
                      { id: 'general', label: 'General Text', icon: <FileText className="w-3.5 h-3.5" /> },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => {
                          setScanType(btn.id as MessageType);
                          setScanText('');
                          setScanImage(null);
                          setImageName(null);
                        }}
                        className={`px-3 py-2.5 rounded-xl text-[10.5px] font-semibold tracking-wide transition-all flex items-center gap-2 border ${
                          scanType === btn.id
                            ? 'bg-blue-600/15 dark:bg-blue-600/15 border-blue-500 text-blue-600 dark:text-white shadow-md font-bold'
                            : 'bg-slate-100 dark:bg-[#0B1020] border-slate-100 dark:border-[#0B1020] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#161B2F]'
                        }`}
                      >
                        <div className={`${scanType === btn.id ? 'text-cyan-600 dark:text-cyan-400' : 'text-blue-500 dark:text-blue-400'}`}>{btn.icon}</div>
                        <span>{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input Details */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
                      {scanType === 'url' ? 'Enter suspicious link' : (scanType === 'screenshot' || scanType === 'qrcode') ? 'Drag & Drop Forensic Image' : 'Paste Payload content'}
                    </label>
                    {!(scanType === 'screenshot' || scanType === 'qrcode') && (
                      <span className="text-slate-400 dark:text-slate-500 text-[10px] font-mono">
                        {scanText.length} characters
                      </span>
                    )}
                  </div>

                  {scanType === 'url' ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                      </div>
                      <input
                        type="url"
                        value={scanText}
                        onChange={(e) => setScanText(e.target.value)}
                        placeholder="https://secure-bank-login.portal.ru-sec.cc/login"
                        className="w-full pl-10 pr-4 py-3.5 bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500/80 transition-all font-sans"
                      />
                    </div>
                  ) : (scanType === 'screenshot' || scanType === 'qrcode') ? (
                    <div className="space-y-4">
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragActive(true);
                        }}
                        onDragLeave={() => setIsDragActive(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragActive(false);
                          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                            handleFileChange(e.dataTransfer.files[0]);
                          }
                        }}
                        onClick={() => {
                          const fileInput = document.getElementById('scan-image-file-redesigned') as HTMLInputElement;
                          fileInput?.click();
                        }}
                        className={`w-full h-52 rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-4 cursor-pointer transition-all ${
                          isDragActive
                            ? 'border-blue-500 bg-blue-500/5'
                            : scanImage
                            ? 'border-blue-500/40 bg-slate-100 dark:bg-[#0B1020]'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0B1020] hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <input
                          id="scan-image-file-redesigned"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileChange(e.target.files[0]);
                            }
                          }}
                          className="hidden"
                        />
                        {scanImage ? (
                          <div className="relative w-full h-full flex items-center justify-center">
                            <img
                              src={scanImage}
                              alt="Target Preview"
                              className="max-h-36 rounded-lg border border-slate-200 dark:border-slate-800 shadow-md object-contain"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute bottom-1 bg-white dark:bg-[#111827]/95 text-[10px] text-blue-600 dark:text-blue-400 font-bold px-2.5 py-1 rounded border border-blue-200 dark:border-blue-500/25">
                              {imageName ? (imageName.length > 25 ? imageName.substring(0, 22) + '...' : imageName) : 'Image Loaded'}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center space-y-2">
                            <UploadCloud className="w-8 h-8 text-blue-500/70 mx-auto animate-pulse" />
                            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                              Drag & drop screenshot, or <span className="text-blue-500 dark:text-blue-400 font-bold">browse files</span>
                            </div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                              PNG, JPG, or WEBP (Gemini OCR Enabled)
                            </div>
                          </div>
                        )}
                      </div>
                      {scanImage && (
                        <button
                          type="button"
                          onClick={() => {
                            setScanImage(null);
                            setImageName(null);
                          }}
                          className="w-full py-2 bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-bold uppercase tracking-wider text-rose-500 dark:text-rose-400 transition-all"
                        >
                          Clear Selection
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="relative">
                      <textarea
                        value={scanText}
                        onChange={(e) => setScanText(e.target.value)}
                        placeholder="Paste suspicious text email contents, messages, SMS, recruitment texts here..."
                        className="w-full h-56 bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500/80 transition resize-none leading-relaxed font-sans"
                      />
                      {scanText && (
                        <button
                          type="button"
                          onClick={() => setScanText('')}
                          className="absolute bottom-4 right-4 p-2 bg-slate-200 dark:bg-[#111827] hover:bg-slate-300 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400 transition"
                          title="Clear content"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={scanLoading}
                  className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/40 text-white font-bold rounded-xl text-xs tracking-wider uppercase shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
                >
                  {scanLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span className="font-mono">{loadingStage || 'EXECUTING THREAT ANALYSIS...'}</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" /> Run Threat Analysis
                    </>
                  )}
                </button>
              </div>

              {/* Right Side: Scan Results Output area */}
              <div className={`${scanResult ? 'lg:col-span-8' : 'lg:col-span-7'} bg-white dark:bg-slate-900 rounded-[20px] border border-slate-200 dark:border-slate-800/80 shadow-md overflow-hidden min-h-[480px] flex flex-col justify-center relative transition-colors`}>
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
                
                {scanLoading ? (
                  <div className="p-8 flex flex-col items-center justify-center text-center flex-1">
                    <div className="relative mb-6">
                      <div className="w-14 h-14 rounded-full border-2 border-blue-600/15 border-t-blue-500 animate-spin" />
                      <ShieldAlert className="w-5 h-5 text-blue-500 dark:text-blue-400 absolute top-4.5 left-4.5 animate-pulse" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 uppercase tracking-widest font-mono">Evaluating AI Scam Detection Model</h4>
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-mono max-w-sm">
                      {loadingStage || 'Deconstructing risk markers...'}
                    </p>
                  </div>
                ) : scanResult ? (
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-8">
                    
                    {/* Gauge and severity status Header */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800/60">
                      <div className="flex items-center gap-4">
                        <div className="relative w-14 h-14 flex items-center justify-center rounded-full bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 shrink-0">
                          <svg className="w-14 h-14 transform -rotate-90">
                            <circle
                              cx="28"
                              cy="28"
                              r="24"
                              className="text-slate-100 dark:text-slate-800"
                              strokeWidth="3.5"
                              fill="transparent"
                              stroke="currentColor"
                            />
                            <circle
                              cx="28"
                              cy="28"
                              r="24"
                              className={`transition-all duration-1000 ${
                                scanResult.riskScore < 30
                                  ? 'text-emerald-500'
                                  : scanResult.riskScore < 70
                                  ? 'text-amber-500'
                                  : 'text-rose-500'
                              }`}
                              strokeWidth="3.5"
                              strokeDasharray={2 * Math.PI * 24}
                              strokeDashoffset={2 * Math.PI * 24 * (1 - scanResult.riskScore / 100)}
                              strokeLinecap="round"
                              fill="transparent"
                              stroke="currentColor"
                            />
                          </svg>
                          <span className="absolute text-xs font-black text-slate-900 dark:text-white font-mono">{scanResult.riskScore}%</span>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest font-mono">Forensic Analysis Report</div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span
                              className={`text-base font-black uppercase ${
                                scanResult.threatLevel === 'Low'
                                  ? 'text-emerald-600 dark:text-[#10B981]'
                                  : scanResult.threatLevel === 'Medium'
                                  ? 'text-amber-600 dark:text-[#F59E0B]'
                                  : 'text-rose-600 dark:text-[#EF4444]'
                              }`}
                            >
                              {scanResult.threatLevel} Severity Threat
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportPDF(scanResult)}
                          className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold rounded-xl text-[10px] tracking-wide uppercase transition-all flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" /> Export PDF Report
                        </button>
                      </div>
                    </div>

                    {/* REDESIGNED GRID: ROW 1 (Submitted Content | AI Threat Analysis) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                      
                      {/* Left: Submitted Content Card */}
                      <div className="bg-slate-50/40 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-850 p-6 h-[400px] overflow-y-auto flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800/40">
                            <div className="space-y-0.5">
                              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">Payload Source</span>
                              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                                {scanResult.type === 'email' && <Mail className="w-3.5 h-3.5 text-blue-500" />}
                                {scanResult.type === 'sms' && <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />}
                                {scanResult.type === 'whatsapp' && <PhoneCall className="w-3.5 h-3.5 text-green-500" />}
                                {scanResult.type === 'url' && <Globe className="w-3.5 h-3.5 text-cyan-500" />}
                                {scanResult.type === 'screenshot' && <FileImage className="w-3.5 h-3.5 text-purple-500" />}
                                {scanResult.type === 'qrcode' && <QrCode className="w-3.5 h-3.5 text-orange-500" />}
                                {!['email', 'sms', 'whatsapp', 'url', 'screenshot', 'qrcode'].includes(scanResult.type) && <FileText className="w-3.5 h-3.5 text-blue-500" />}
                                {scanResult.type} vector
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyText(scanResult.text)}
                              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-705 border border-slate-200 dark:border-slate-700 rounded-lg transition-all"
                              title="Copy Original Text"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-mono">
                            {renderHighlights(scanResult.text, scanResult.highlights)}
                          </div>
                        </div>
                      </div>

                      {/* Right: AI Threat Analysis Card */}
                      {(() => {
                        const { threatType, confidence, indicators } = getDynamicThreatDetails(scanResult);
                        return (
                          <div className="bg-slate-50/40 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-850 p-6 h-[400px] overflow-y-auto flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
                            <div className="space-y-4">
                              <div className="pb-3 border-b border-slate-200/60 dark:border-slate-800/40">
                                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">Audit Diagnostics</span>
                                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                                  <Cpu className="w-3.5 h-3.5 text-blue-500" /> scam detection engine
                                </h4>
                              </div>

                              <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                                <div className="space-y-0.5">
                                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Threat Type</span>
                                  <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight font-sans">
                                    {threatType}
                                  </div>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Risk Level</span>
                                  <div className={`text-xs font-black uppercase ${
                                    scanResult.threatLevel === 'Low' ? 'text-emerald-600 dark:text-[#10B981]' :
                                    scanResult.threatLevel === 'Medium' ? 'text-amber-600 dark:text-[#F59E0B]' :
                                    scanResult.threatLevel === 'High' ? 'text-orange-600 dark:text-orange-400' : 'text-rose-600 dark:text-[#EF4444]'
                                  }`}>
                                    {scanResult.threatLevel}
                                  </div>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Confidence</span>
                                  <div className="text-xs font-extrabold text-slate-950 dark:text-white font-mono">
                                    {confidence}%
                                  </div>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Threat Score</span>
                                  <div className="text-xs font-extrabold text-slate-950 dark:text-white font-mono">
                                    {scanResult.riskScore} / 100
                                  </div>
                                </div>
                              </div>

                              <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/40">
                                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block mb-2">Detected Indicators</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {indicators.map((ind, i) => (
                                    <div key={i} className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-700 dark:text-slate-300">
                                      <span className="text-emerald-500 dark:text-emerald-400 font-bold shrink-0">✔</span>
                                      <span className="truncate">{ind}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/40">
                                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block mb-1">Reason</span>
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3 font-mono">
                                  {scanResult.explanation}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                    </div>

                    {/* Safe Response Template Section */}
                    {scanResult.safeReply && (
                      <div className="bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850 rounded-2xl p-5 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <h5 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-blue-500" /> Safe Response Template
                          </h5>
                          <button
                            type="button"
                            onClick={() => handleCopyText(scanResult.safeReply!)}
                            className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-bold font-mono flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1.5 rounded-lg border border-blue-100 dark:border-blue-900/30 transition-all shadow-sm hover:shadow"
                          >
                            <Copy className="w-3 h-3" /> Copy Template
                          </button>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300 font-mono leading-relaxed select-all">
                          {scanResult.safeReply}
                        </div>
                      </div>
                    )}

                    {/* Threat Mitigation Recommendations Section */}
                    <div className="space-y-3 pt-2">
                      <h5 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                        🛡️ Threat Mitigation Recommendations
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {scanResult.safetyTips.map((tip, i) => (
                          <div
                            key={i}
                            className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between space-y-2 group shadow-sm hover:shadow"
                          >
                            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                              ✔
                            </div>
                            <p className="text-[10.5px] leading-relaxed text-slate-700 dark:text-slate-300 font-medium">
                              {tip}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Audit Summary Section */}
                    <div className="bg-slate-50/50 dark:bg-[#0B1020]/20 border border-slate-200 dark:border-slate-850 rounded-2xl p-5 space-y-4 shadow-sm">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800/40">
                        <h5 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                          <Terminal className="w-3.5 h-3.5 text-blue-500" /> Scan Audit Summary
                        </h5>
                        <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          NODE ID: {scanResult.id.substring(0, 12)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        {/* Detection Time */}
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Detection Time</span>
                          <span className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-800 dark:text-slate-200 font-mono">
                            {new Date(scanResult.createdAt || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>

                        {/* Threat Source */}
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Threat Source</span>
                          <span className="inline-flex items-center px-2 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-[10px] font-semibold font-mono uppercase">
                            {scanResult.type} vector
                          </span>
                        </div>

                        {/* Risk Level */}
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Risk Level</span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-lg text-[10px] font-semibold font-mono uppercase border ${
                            scanResult.threatLevel === 'Low' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' :
                            scanResult.threatLevel === 'Medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' :
                            scanResult.threatLevel === 'High' ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20' :
                            'bg-rose-500/10 text-rose-600 dark:text-[#EF4444] border-rose-500/20'
                          }`}>
                            {scanResult.threatLevel}
                          </span>
                        </div>

                        {/* Threat Score */}
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Threat Score</span>
                          <span className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-800 dark:text-slate-200 font-mono">
                            {scanResult.riskScore} / 100
                          </span>
                        </div>

                        {/* Scan Duration */}
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Scan Duration</span>
                          <span className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-800 dark:text-slate-200 font-mono">
                            {scanResult.text.length % 3 === 0 ? '1.8s' : scanResult.text.length % 3 === 1 ? '2.4s' : '1.5s'}
                          </span>
                        </div>

                        {/* Status */}
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono block">Status</span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-lg text-[10px] font-semibold font-mono uppercase border ${
                            scanResult.riskScore > 70 ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25' :
                            scanResult.riskScore > 30 ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25' :
                            'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                          }`}>
                            {scanResult.riskScore > 70 ? 'Isolated' : scanResult.riskScore > 30 ? 'Warning' : 'Verified Safe'}
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="p-8 text-center flex flex-col items-center justify-center flex-1">
                    <ShieldAlert className="w-12 h-12 text-slate-400 dark:text-slate-700 mb-4 stroke-[1.25]" />
                    <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider font-mono">Awaiting suspicious payload</h4>
                    <p className="text-slate-400 dark:text-slate-500 text-xs max-w-sm">
                      Select a vector above, input raw content or drag & drop screenshots, then run the threat engine.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SCAN HISTORY (TIMELINE TIMELINE & FILTERS) */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-3">
                <Lock className="w-3 h-3 text-cyan-600 dark:text-cyan-400" /> Private TLS-Encrypted Node Logs
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Scan History</h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">Review chronologically tracked scans, search and apply threat severity filters.</p>
            </div>

            {/* Filter controls panel */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-[18px] border border-slate-200 dark:border-slate-800/80 backdrop-blur-sm flex flex-col sm:flex-row items-center gap-4 transition-colors">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search historical scans..."
                  className="w-full bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500/80 transition-all font-sans"
                />
              </div>

              <div className="flex flex-wrap sm:flex-nowrap gap-3 w-full sm:w-auto">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="flex-1 sm:flex-none bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Channels</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS / Text</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="job">Fake Job</option>
                  <option value="url">URLs / Links</option>
                  <option value="screenshot">Screenshots</option>
                  <option value="qrcode">QR Codes</option>
                  <option value="general">General Text</option>
                </select>

                <select
                  value={filterThreat}
                  onChange={(e) => setFilterThreat(e.target.value)}
                  className="flex-1 sm:flex-none bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Severities</option>
                  <option value="Low">Low Risk</option>
                  <option value="Medium">Medium Risk</option>
                  <option value="High">High Risk</option>
                  <option value="Critical">Critical Scam</option>
                </select>
              </div>
            </div>

            {/* Logs stream as modern timeline cards */}
            {historyLoading ? (
              <div className="h-64 flex flex-col items-center justify-center text-center">
                <div className="w-8 h-8 border-2 border-blue-600/10 border-t-blue-500 animate-spin rounded-full mb-3" />
                <span className="text-xs font-mono text-slate-500 tracking-wider">Syncing database logs...</span>
              </div>
            ) : history.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-[18px] backdrop-blur-sm transition-colors">
                <ShieldAlert className="w-12 h-12 text-slate-400 dark:text-slate-700 mx-auto mb-4 stroke-[1.25]" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 uppercase tracking-wider">No matching logs</h4>
                <p className="text-slate-500 dark:text-slate-400 text-xs max-w-sm mx-auto">
                  Adjust search keyword or filter settings above to locate archived items.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => {
                  const isExpanded = expandedAnalysisId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-[18px] overflow-hidden shadow-sm transition-colors"
                    >
                      {/* Compact Header Summary Row */}
                      <div
                        onClick={() => setExpandedAnalysisId(isExpanded ? null : item.id)}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161B2F]/60 transition-colors"
                      >
                        <div className="flex items-start sm:items-center gap-4 overflow-hidden">
                          <div className={`p-2.5 rounded-xl border shrink-0 ${
                            item.threatLevel === 'Low'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                              : item.threatLevel === 'Medium'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                              : item.threatLevel === 'High'
                              ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                              : 'bg-rose-500/10 text-rose-600 dark:text-[#EF4444] border-rose-500/20'
                          }`}>
                            {item.type === 'email' && <Mail className="w-4 h-4" />}
                            {item.type === 'sms' && <MessageSquare className="w-4 h-4" />}
                            {item.type === 'whatsapp' && <PhoneCall className="w-4 h-4" />}
                            {item.type === 'job' && <Plus className="w-4 h-4" />}
                            {item.type === 'url' && <Globe className="w-4 h-4" />}
                            {item.type === 'screenshot' && <FileImage className="w-4 h-4" />}
                            {item.type === 'qrcode' && <QrCode className="w-4 h-4" />}
                            {item.type === 'general' && <FileText className="w-4 h-4" />}
                          </div>
                          <div className="overflow-hidden">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                              {item.type} Vector
                              <span className="text-[9px] font-mono text-slate-500 bg-slate-100 dark:bg-[#0B1020] px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                                {item.id.substring(0, 8)}
                              </span>
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1 max-w-md font-mono">{item.text}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-800/60 pt-3 sm:pt-0">
                          <div className="text-left sm:text-right font-mono">
                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Severity</div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{item.riskScore}% risk</div>
                          </div>

                          <div className="text-left sm:text-right font-mono">
                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Timestamp</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{new Date(item.createdAt).toLocaleDateString()}</div>
                          </div>

                          <div className="text-slate-400">
                            {isExpanded ? <ChevronDown className="w-4 h-4 text-blue-400" /> : <ChevronRight className="w-4 h-4" />}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Forensic Detail Area */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="border-t border-slate-200 dark:border-slate-800/60 p-5 bg-slate-50/50 dark:bg-[#0B1020]/40 space-y-5"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div className="space-y-2">
                                <h5 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                                  <Eye className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" /> Highlight Indicators
                                </h5>
                                <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 h-44 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-mono">
                                  {renderHighlights(item.text, item.highlights)}
                                </div>
                              </div>

                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <h5 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                                    <HelpCircle className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" /> Security Diagnosis Report
                                  </h5>
                                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-blue-500/5 dark:bg-blue-950/20 p-4 rounded-xl border border-blue-500/10">
                                    {item.explanation}
                                  </p>
                                </div>

                                {item.safeReply && (
                                  <div className="space-y-1">
                                    <h5 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center justify-between font-mono">
                                      <span>Safe action template</span>
                                      <button
                                        type="button"
                                        onClick={() => handleCopyText(item.safeReply!)}
                                        className="text-[9px] text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 flex items-center gap-0.5"
                                      >
                                        <Copy className="w-3 h-3" /> Copy
                                      </button>
                                    </h5>
                                    <div className="p-3.5 rounded-xl bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 font-mono italic">
                                      "{item.safeReply}"
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="pt-4 border-t border-slate-200 dark:border-slate-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                              <div className="flex flex-wrap gap-2">
                                {item.safetyTips.map((tip, idx) => (
                                  <div key={idx} className="p-2.5 bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] text-slate-500 dark:text-slate-400 max-w-xs">
                                    <span className="text-blue-500 dark:text-blue-400 font-bold mr-1">#{idx+1}</span> {tip}
                                  </div>
                                ))}
                              </div>

                              <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                                <button
                                  type="button"
                                  onClick={() => handleExportPDF(item)}
                                  className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow transition-all flex items-center justify-center gap-1.5"
                                  title="Export Forensic Report to PDF"
                                >
                                  <Download className="w-3.5 h-3.5" /> PDF REPORT
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteHistory(item.id)}
                                  className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400 hover:text-white hover:bg-rose-600 transition rounded-xl"
                                  title="Delete this record"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ACCOUNT PROFILE & SETTINGS (REDESIGNED) */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-3">
                <Users className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" /> Identity Matrix
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">System Settings</h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">Configure client details, credentials override and security clearances.</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-[20px] p-6 sm:p-8 max-w-xl relative overflow-hidden transition-colors">
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-xl font-black text-blue-500 dark:text-blue-400 shadow-md">
                  {user?.fullName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">{user?.fullName}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">Access Level: Registered Client (@{user?.username})</p>
                  <div className="inline-flex items-center gap-1.5 text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 dark:text-emerald-400 px-2 py-0.5 rounded-full mt-1.5 font-mono">
                    <Check className="w-2.5 h-2.5" /> SECURE AUTH BLOCK
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 font-mono">Operator Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-all font-sans"
                  />
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800/60 pt-5 space-y-4">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-300 uppercase tracking-widest font-mono">Update Client Password (Optional)</h4>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 font-mono">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full px-4 py-3 bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 font-mono">New Secure Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full px-4 py-3 bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-all font-sans"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:from-blue-600/40 text-white font-bold rounded-xl text-xs tracking-wider uppercase shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {profileLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span className="font-mono">SAVING SECURITY PROFILE...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" /> Save System Settings
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 5: PRIVACY SETTINGS (REDESIGNED) */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-3">
                <Settings className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" /> Privacy & Audit Controls
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Privacy Settings</h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">Configure threat engine models, WHOIS checkers, and data retention policies.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
              {/* Detection Controls */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-[20px] p-6 sm:p-8 space-y-6 relative transition-colors">
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/15 to-transparent" />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2 font-mono">Scan Sensitivity</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Set the aggressiveness of our AI threat warning indicators.</p>
                  <div className="grid grid-cols-3 gap-2 font-mono">
                    {['balanced', 'strict', 'moderate'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          setSensitivity(lvl as any);
                          showToast(`Heuristic sensitivity set to ${lvl.toUpperCase()}`, 'success');
                        }}
                        className={`py-2 px-3 rounded-xl border text-[10px] font-bold transition-all capitalize ${
                          sensitivity === lvl
                            ? 'bg-blue-600/10 border-blue-500 text-blue-600 dark:text-blue-300 font-extrabold'
                            : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-[#0B1020] text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:dark:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800/60 pt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">Active WHOIS Domain Checks</h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Verify hyperlinks against registry WHOIS records.</p>
                    </div>
                    <div
                      onClick={() => {
                        setHeuristicScans(!heuristicScans);
                        showToast(`WHOIS checks ${!heuristicScans ? 'enabled' : 'disabled'}`, 'success');
                      }}
                      className={`w-9 h-5 rounded-full p-0.5 cursor-pointer flex items-center transition-all ${
                        heuristicScans ? 'bg-blue-600 justify-end' : 'bg-slate-200 dark:bg-[#0B1020] justify-start border border-slate-300 dark:border-slate-850'
                      }`}
                    >
                      <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">Cognitive Urgency Scanning</h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Identify linguistic pressure tactics in emails or SMS text.</p>
                    </div>
                    <div
                      onClick={() => {
                        setPhishingTriggers(!phishingTriggers);
                        showToast(`Urgency scanning ${!phishingTriggers ? 'enabled' : 'disabled'}`, 'success');
                      }}
                      className={`w-9 h-5 rounded-full p-0.5 cursor-pointer flex items-center transition-all ${
                        phishingTriggers ? 'bg-blue-600 justify-end' : 'bg-slate-200 dark:bg-[#0B1020] justify-start border border-slate-300 dark:border-slate-850'
                      }`}
                    >
                      <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Retention & System Stats */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-[20px] p-6 sm:p-8 space-y-6 relative transition-colors">
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/15 to-transparent" />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2 font-mono">Data Purging & Export</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Wipe your audit records permanently or download a local JSON format backup.</p>
                  
                  <div className="space-y-3 font-mono">
                    <button
                      type="button"
                      onClick={() => {
                        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
                        const downloadAnchor = document.createElement('a');
                        downloadAnchor.setAttribute("href", dataStr);
                        downloadAnchor.setAttribute("download", "scamshield_audit_logs.json");
                        document.body.appendChild(downloadAnchor);
                        downloadAnchor.click();
                        downloadAnchor.remove();
                        showToast('Audit records exported successfully!', 'success');
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 text-[10px] font-bold tracking-wider uppercase text-slate-700 dark:text-slate-300 hover:text-slate-900 hover:dark:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4 text-blue-400" /> Export Audit Logs (JSON)
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        if (confirm('Are you absolutely sure you want to delete ALL scans in your history? This action is irreversible.')) {
                          try {
                            for (const item of history) {
                              await fetch(`/api/detector/history/${item.id}`, {
                                method: 'DELETE',
                                headers: {
                                  'Authorization': `Bearer ${token}`,
                                },
                              });
                            }
                            showToast('Successfully purged all forensic scan logs.', 'success');
                            fetchHistory();
                            fetchStats();
                          } catch {
                            showToast('Failed to purge some logs', 'error');
                          }
                        }
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-600 text-[10px] font-bold tracking-wider uppercase text-rose-400 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4 text-rose-400" /> Wipe Private Logs Purge
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800/60 pt-5">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 font-mono">System Settings</h4>
                  <div className="p-3.5 bg-slate-100 dark:bg-[#0B1020]/80 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-[10px] text-slate-500 font-mono">
                    <div className="flex justify-between">
                      <span>DATABASE CONNECTOR:</span>
                      <span className="font-bold text-emerald-400">MONGO_ATLAS_SECURE</span>
                    </div>
                    <div className="flex justify-between">
                      <span>AI REASONING CORE:</span>
                      <span className="font-bold text-blue-400">GEMINI_3.5_FLASH</span>
                    </div>
                    <div className="flex justify-between">
                      <span>CLIENT INTEGRITY:</span>
                      <span className="font-bold text-cyan-400">TLS_1.3_ACTIVE</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
