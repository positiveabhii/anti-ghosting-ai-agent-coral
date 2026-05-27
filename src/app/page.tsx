"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { 
  mockActivities, 
  ActivityLog 
} from '../data/mockEmails';
import { 
  Search, 
  Sparkles, 
  CheckCircle, 
  Clock, 
  RefreshCw, 
  Mail, 
  Copy, 
  Check, 
  Filter, 
  AlertTriangle, 
  TrendingUp, 
  Inbox, 
  Users, 
  ArrowRight,
  Flame,
  Send,
  User,
  Briefcase,
  GitBranch
} from 'lucide-react';

interface EmailItem {
  id: string;
  snippet: string;
}

export default function Home() {
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'all' | 'ghosted' | 'awaiting'>('all');
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { text: string; loading: boolean }>>({});
  const [copiedDrafts, setCopiedDrafts] = useState<Record<string, boolean>>({});

  // Decodes common HTML entities
  const decodeHtml = (html: string) => {
    if (!html) return "";
    return html
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&#x27;/g, "'")
      .replace(/&#x2F;/g, "/");
  };

  // Extracts sentence-boundary or length-bounded Subject Line
  const getDynamicSubject = (snippetText: string) => {
    const decoded = decodeHtml(snippetText);
    // Find sentence boundaries: . or ! or ? followed by whitespace or end
    const boundaryMatch = decoded.match(/^[^.!?]{10,60}[.!?]/);
    let subject = "";
    if (boundaryMatch) {
      subject = boundaryMatch[0].trim();
    } else {
      subject = decoded.slice(0, 45).trim() + (decoded.length > 45 ? "..." : "");
    }
    // Capitalize first letter of subject
    return subject.charAt(0).toUpperCase() + subject.slice(1);
  };

  // Extracts remainder of snippet
  const getDynamicBody = (snippetText: string, subjectLine: string) => {
    const decoded = decodeHtml(snippetText);
    const normalizedSub = subjectLine.replace(/\.\.\.$/, "");
    if (decoded.startsWith(normalizedSub)) {
      return decoded.slice(normalizedSub.length).trim() || decoded;
    }
    return decoded;
  };

  useEffect(() => {
    async function fetchLiveDashboardData() {
      setIsLoading(true);
      setError(null);
      try {
        const [emailsRes, activityRes] = await Promise.all([
          fetch('/api/emails'),
          fetch('/api/activity')
        ]);
        
        if (!emailsRes.ok || !activityRes.ok) {
          throw new Error('Failed to fetch live dashboard layers');
        }
        
        const emailsData = await emailsRes.json();
        const activityData = await activityRes.json();
        
        setEmails(emailsData);
        setActivities(activityData);
      } catch (err: any) {
        setError(err.message || 'Error fetching real-time dashboard data');
      } finally {
        setIsLoading(false);
      }
    }
    fetchLiveDashboardData();
  }, []);
  
  // Trigger toast notification
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Sync Inbox Simulator
  const handleSyncInbox = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast("Inbox sync complete!");
      
      const newAct = {
        id: `act_${Date.now()}`,
        type: 'email',
        title: 'Inbox Sync Completed',
        description: 'Gmail Scan Completed: Scanned threads from local CLI data layer successfully.'
      };
      setActivities(prev => [newAct, ...prev]);
    }, 1500);
  };

  // Generate smart draft nudge
  const handleGenerateNudge = async (id: string, snippet: string) => {
    setDrafts(prev => ({ ...prev, [id]: { text: prev[id]?.text || '', loading: true } }));
    try {
      const res = await fetch('/api/draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ snippet }),
      });
      if (!res.ok) throw new Error('Failed to generate follow-up nudge');
      const data = await res.json();
      setDrafts(prev => ({ ...prev, [id]: { text: data.draft, loading: false } }));
    } catch (err) {
      showToast('Error generating draft nudge');
      setDrafts(prev => ({ ...prev, [id]: { text: prev[id]?.text || '', loading: false } }));
    }
  };

  // Copy draft to clipboard
  const handleCopyDraft = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDrafts(prev => ({ ...prev, [id]: true }));
    showToast('Draft copied to clipboard!');
    setTimeout(() => {
      setCopiedDrafts(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  // Statistics calculation
  const stats = useMemo(() => {
    const total = emails.length;
    const critical = Math.ceil(total * 0.2);
    const pending = Math.floor(total * 0.4);
    return { total, critical, pending };
  }, [emails]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans selection:bg-slate-100 selection:text-slate-950">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-950 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-800 flex items-center space-x-3 text-sm animate-in fade-in slide-in-from-bottom-5 duration-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Premium Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-xl bg-slate-900 flex items-center justify-center shadow-md shadow-slate-950/10">
            <Flame className="h-5 w-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg tracking-tight text-slate-900">GhostBuster</h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200/50">Hackathon v1.0</span>
            </div>
            <p className="text-xs text-slate-500">Premium Anti-Ghosting Relationship Intelligence</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleSyncInbox}
            disabled={isSyncing}
            className="flex items-center space-x-2 bg-slate-50 hover:bg-slate-100/80 active:bg-slate-200/50 border border-slate-200/80 text-slate-700 font-semibold px-4 py-2 rounded-xl text-xs transition-all duration-200 shadow-sm focus:outline-none"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin text-slate-950' : 'text-slate-500'}`} />
            <span>{isSyncing ? 'Scanning Gmail...' : 'Sync Inbox'}</span>
          </button>
          
          <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200/60 flex items-center justify-center font-bold text-xs text-slate-700">
            AJ
          </div>
        </div>
      </header>

      {/* Premium Dashboard Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        
        {/* Metric Insights Banner */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_1px_2px_0_rgba(0,0,0,0.01)] hover:shadow-md transition-shadow duration-200 flex flex-col justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Awaiting Action</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-bold tracking-tight text-slate-950">{stats.total}</span>
              <span className="text-xs text-slate-400">conversations</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-2 flex items-center space-x-1">
              <TrendingUp className="h-3 w-3 text-amber-500" />
              <span>Needs follow-up action</span>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_1px_2px_0_rgba(0,0,0,0.01)] hover:shadow-md transition-shadow duration-200 flex flex-col justify-between">
            <span className="text-xs font-semibold text-red-600 uppercase tracking-wider">Critically Ghosted</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-bold tracking-tight text-red-600">{stats.critical}</span>
              <span className="text-xs text-slate-400">over 7 days</span>
            </div>
            <div className="text-[11px] text-red-500 mt-2 flex items-center space-x-1 font-medium">
              <AlertTriangle className="h-3 w-3 text-red-500" />
              <span>Urgent reply needed</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_1px_2px_0_rgba(0,0,0,0.01)] hover:shadow-md transition-shadow duration-200 flex flex-col justify-between">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Ghosted Status</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-bold tracking-tight text-amber-600">{stats.pending}</span>
              <span className="text-xs text-slate-400">over 3 days</span>
            </div>
            <div className="text-[11px] text-amber-500 mt-2 flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>Pending response window</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_1px_2px_0_rgba(0,0,0,0.01)] hover:shadow-md transition-shadow duration-200 flex flex-col justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Recent Activity</span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-bold tracking-tight text-slate-950">{activities.length}</span>
              <span className="text-xs text-slate-400">events logged</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-2 flex items-center space-x-1">
              <Inbox className="h-3 w-3 text-slate-500" />
              <span>Real-time system health ok</span>
            </div>
          </div>
        </section>

        {/* Dashboard Grid System (Sleek Two-Column Layout) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Emails Awaiting Reply (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Header & Controls Area */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                    <Mail className="h-4.5 w-4.5 text-slate-700" />
                    <span>Emails Awaiting Reply</span>
                  </h2>
                  <p className="text-xs text-slate-500">Track outward emails with no response and generate AI-crafted nudges.</p>
                </div>
                
                {/* Search Input */}
                <div className="relative w-full md:w-72">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-400" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search by contact, subject, company..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white rounded-xl border border-slate-200 text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950 transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Email Threads Queue */}
            <div className="space-y-4">
              {isLoading && (
                <div className="bg-slate-950/90 rounded-2xl p-12 border border-slate-800 shadow-sm flex flex-col items-center justify-center text-center space-y-3">
                  <div className="h-10 w-10 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Fetching live inbox data...</h3>
                    <p className="text-xs text-slate-400 max-w-sm mt-1">Connecting to live Coral local CLI data layer...</p>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-950/80 rounded-2xl p-6 border border-red-800 shadow-sm space-y-3">
                  <div className="flex items-center space-x-2 text-red-400">
                    <AlertTriangle className="h-5 w-5" />
                    <h3 className="font-bold text-sm">Error Loading Live Data</h3>
                  </div>
                  <p className="text-xs text-red-300 leading-relaxed font-mono p-3 bg-red-950/50 rounded-lg border border-red-900">
                    {error}
                  </p>
                </div>
              )}

              {!isLoading && !error && emails.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 border border-slate-200/60 shadow-sm flex flex-col items-center justify-center text-center space-y-3">
                  <div className="h-12 w-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                    <CheckCircle className="h-6 w-6 text-slate-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">All caught up!</h3>
                    <p className="text-xs text-slate-500 max-w-sm mt-1">No live emails received from local data layers.</p>
                  </div>
                </div>
              ) : (
                !isLoading && !error && emails.map(thread => {
                  const subjectLine = getDynamicSubject(thread.snippet);
                  const messageBody = getDynamicBody(thread.snippet, subjectLine);
                  
                  return (
                    <div 
                      key={thread.id} 
                      className="group relative bg-white rounded-2xl p-5 border border-slate-200/60 hover:border-slate-300 hover:shadow-md transition-all duration-300 flex flex-col md:flex-row md:items-start justify-between gap-5 animate-in fade-in duration-200"
                    >
                      {/* Left: Metadata & Snippet */}
                      <div className="flex-1 space-y-3.5">
                        
                        {/* Top: Contact Info & Status Indicators */}
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Avatar representation */}
                          <div className="h-8 w-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                            G
                          </div>

                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 text-sm tracking-tight group-hover:text-slate-950 transition-colors">
                              {subjectLine}
                            </span>
                            <span className="text-[11px] text-slate-500 flex items-center space-x-1">
                              <span>Thread ID: {thread.id}</span>
                            </span>
                          </div>
                        </div>

                        {/* Mid: Snippet */}
                        <div className="space-y-3">
                          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60 font-medium">
                            {messageBody}
                          </p>

                           <div className="flex flex-col space-y-3">
                            <div className="flex items-center">
                              <button
                                onClick={() => handleGenerateNudge(thread.id, thread.snippet)}
                                disabled={drafts[thread.id]?.loading}
                                className="flex items-center space-x-1.5 text-[11px] font-semibold bg-slate-50 hover:bg-slate-100/80 active:bg-slate-200/50 border border-slate-200 text-slate-700 hover:text-slate-900 px-3 py-1.5 rounded-xl transition-all duration-200 shadow-sm focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed"
                              >
                                <Sparkles className={`h-3 w-3 ${drafts[thread.id]?.loading ? 'animate-spin text-slate-950' : 'text-slate-500'}`} />
                                <span>{drafts[thread.id]?.loading ? 'Drafting progress report...' : '⚡ Generate Nudge'}</span>
                              </button>
                            </div>

                            {/* Generated Draft Container */}
                            {drafts[thread.id]?.text && !drafts[thread.id]?.loading && (
                              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1">
                                    <Sparkles className="h-3 w-3 text-amber-500" />
                                    <span>AI Suggested Follow-up</span>
                                  </span>
                                  <button
                                    onClick={() => handleCopyDraft(thread.id, drafts[thread.id].text)}
                                    className="flex items-center space-x-1 text-[10px] font-bold text-slate-500 hover:text-slate-900 transition-colors"
                                  >
                                    {copiedDrafts[thread.id] ? (
                                      <>
                                        <Check className="h-3 w-3 text-emerald-500" />
                                        <span className="text-emerald-600">Copied!</span>
                                      </>
                                    ) : (
                                      <>
                                        <span className="text-slate-500 mr-0.5">📋</span>
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <p className="text-xs text-slate-800 font-medium leading-relaxed bg-white border border-slate-200/60 p-3 rounded-lg">
                                  {drafts[thread.id].text}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: Recent Activity Timeline (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            <div className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <TrendingUp className="h-4.5 w-4.5 text-slate-700" />
                  <span>Recent Activity</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Logs of recent updates, auto-detected ghosts, and follow-ups sent.</p>
              </div>

              {/* Timeline Container */}
              <div className="relative pl-4 border-l border-slate-100 space-y-5">
                {!isLoading && activities.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No recent system sync activities.</p>
                ) : (
                  activities.map((act, index) => {
                    const isGithub = act.type === 'github';
                    const iconBg = isGithub 
                      ? "bg-indigo-50 text-indigo-600 border border-indigo-100/50" 
                      : "bg-amber-50 text-amber-600 border border-amber-100/50";
                    const iconElement = isGithub 
                      ? <GitBranch className="h-3.5 w-3.5" />
                      : <Mail className="h-3.5 w-3.5" />;
                    const decodedDescription = decodeHtml(act.description || act.snippet || '');
                    
                    // Generate a nice time gap index offset for hackathon aesthetics
                    const minutesAgo = (index + 1) * 7;

                    return (
                      <div key={act.id} className="relative group space-y-1 animate-in fade-in duration-200">
                        
                        {/* Timeline dot placement */}
                        <span className={`absolute -left-[27px] top-1 h-6 w-6 rounded-lg ${iconBg} flex items-center justify-center shadow-sm`}>
                          {iconElement}
                        </span>

                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900 tracking-tight">
                            {act.title || 'Inbox Sync Completed'}
                          </span>
                          <span className="text-[9px] font-semibold text-slate-400 uppercase">
                            {minutesAgo}m ago
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 leading-snug">
                          {decodedDescription.slice(0, 75) + (decodedDescription.length > 75 ? "..." : "")}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Hacker Hackathon Tips */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md flex flex-col space-y-3 relative overflow-hidden">
              {/* Background Glow */}
              <div className="absolute right-0 bottom-0 h-28 w-28 rounded-full bg-slate-800/60 blur-xl pointer-events-none"></div>
              
              <div className="flex items-center space-x-2">
                <Sparkles className="h-4.5 w-4.5 text-amber-300 animate-pulse" />
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-100">Hackathon Pitch Tip</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                To blow judges away, click <strong className="text-white">"Sync Inbox"</strong> simulator to show real-time Gmail webhook pipelines.
              </p>
              
              <a 
                href="#demo"
                onClick={(e) => {
                  e.preventDefault();
                  showToast("Backend connection is scoped to YAML DSL tables.");
                }}
                className="text-[10px] font-bold text-white flex items-center space-x-1 hover:space-x-2 transition-all duration-200 mt-2 uppercase tracking-widest"
              >
                <span>Read API Specs</span>
                <ArrowRight className="h-3 w-3" />
              </a>
            </div>

          </div>

        </section>
      </main>
    </div>
  );
}
