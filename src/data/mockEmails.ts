export interface Contact {
  name: string;
  email: string;
  avatar?: string;
  company: string;
  role: string;
}

export interface EmailThread {
  id: string;
  contact: Contact;
  subject: string;
  lastSentDate: string; // ISO string
  daysWaiting: number;
  status: 'Ghosted' | 'Critically Ghosted' | 'Awaiting Reply' | 'Snoozed';
  severity: 'high' | 'medium' | 'low';
  category: 'Investor' | 'Client' | 'Partnership' | 'Recruiting' | 'General';
  snippet: string;
  lastOutgoingMessage: string;
  aiSuggestedFollowUp: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string; // ISO string
  type: 'ghost_detected' | 'followup_sent' | 'reply_received' | 'snoozed' | 'crm_sync';
  title: string;
  description: string;
  contactName: string;
}

export const mockEmails: EmailThread[] = [
  {
    id: "1",
    contact: {
      name: "Sarah Jenkins",
      email: "sarah.j@sequoiacap.com",
      avatar: "SJ",
      company: "Sequoia Capital",
      role: "General Partner"
    },
    subject: "Follow up on Seed Round Pitch Deck",
    lastSentDate: "2026-05-20T14:30:00Z",
    daysWaiting: 7,
    status: "Critically Ghosted",
    severity: "high",
    category: "Investor",
    snippet: "Really loved the presentation last week. Just wanted to see if you had time to chat about the next steps and if you need any additional metrics from our end...",
    lastOutgoingMessage: "Hi Sarah, thank you for the wonderful meeting last Wednesday. Attached is the updated slide deck detailing our active user growth. Let me know if you have time for a brief call next week to discuss next steps.",
    aiSuggestedFollowUp: "Hi Sarah, hope you're having a great week. I wanted to share a quick update: we just closed our private beta with a 42% week-over-week retention rate. Let me know if you'd be open to a 10-minute sync this Friday."
  },
  {
    id: "2",
    contact: {
      name: "Alex Rivera",
      email: "alex@stripe.com",
      avatar: "AR",
      company: "Stripe",
      role: "Partnership Lead"
    },
    subject: "Partnership Integration & API Beta Access",
    lastSentDate: "2026-05-23T09:15:00Z",
    daysWaiting: 4,
    status: "Ghosted",
    severity: "medium",
    category: "Partnership",
    snippet: "Thanks for sending over the API docs. Let me know when your tech team can jump on a brief call to coordinate the sandbox environment configuration...",
    lastOutgoingMessage: "Thanks for sharing the docs, Alex. I have reviewed them and they look straightforward. I'd love to set up a 15-min technical sync with our lead engineer.",
    aiSuggestedFollowUp: "Hi Alex, following up on the Stripe integration. We've mapped out the API endpoints on our end and are ready to test. Do you have a developer key we could use for the sandbox sandbox?"
  },
  {
    id: "3",
    contact: {
      name: "Marc Andreessen",
      email: "pmarca@a16z.com",
      avatar: "MA",
      company: "a16z",
      role: "Co-Founder & Partner"
    },
    subject: "CRM Innovation & Hackathon Demo Session",
    lastSentDate: "2026-05-26T18:40:00Z",
    daysWaiting: 1,
    status: "Awaiting Reply",
    severity: "low",
    category: "Investor",
    snippet: "This concept of anti-ghosting is fascinating. Let me think about it and connect you with our consumer tech team tomorrow morning...",
    lastOutgoingMessage: "Hi Marc, here is the 1-minute demo video of Anti-Ghosting CRM. Looking forward to hearing your thoughts!",
    aiSuggestedFollowUp: "Hi Marc, just bumping this in case it got buried. We are presenting the final demo today at 4 PM PST. I will send over the live link as soon as it goes active!"
  },
  {
    id: "4",
    contact: {
      name: "Elena Rostova",
      email: "elena@ycombinator.com",
      avatar: "ER",
      company: "Y Combinator",
      role: "Visiting Partner"
    },
    subject: "YC W26 - Interview Prep & Application Status",
    lastSentDate: "2026-05-18T10:00:00Z",
    daysWaiting: 9,
    status: "Critically Ghosted",
    severity: "high",
    category: "Investor",
    snippet: "We read your application and would like to ask a few follow-up questions regarding your customer acquisition cost and CAC payback period...",
    lastOutgoingMessage: "Dear Elena, thank you for the questions. Here is our detailed breakdown: our CAC is $12.40 with a payback period of 1.8 months. We have updated our application profile with this data as well.",
    aiSuggestedFollowUp: "Hi Elena, hope all is well. I wanted to follow up on the CAC metrics we sent last week. We also just hit a new milestone of 2,500 active sign-ups. Would love to answer any other questions you might have."
  },
  {
    id: "5",
    contact: {
      name: "Devon Webb",
      email: "devon@linear.app",
      avatar: "DW",
      company: "Linear",
      role: "Design Director"
    },
    subject: "Product Design Advisor Role",
    lastSentDate: "2026-05-24T12:00:00Z",
    daysWaiting: 3,
    status: "Awaiting Reply",
    severity: "low",
    category: "Recruiting",
    snippet: "The interface looks exceptionally clean. I'm generally busy with our next launch, but let's chat early next week...",
    lastOutgoingMessage: "Hi Devon, that sounds fantastic. Let me know which days/times work best for you next week and I will coordinate.",
    aiSuggestedFollowUp: "Hi Devon, hope your launch is going smoothly! Let me know if you have a quick 10 minutes to connect this week, or if next week works better."
  }
];

export const mockActivities: ActivityLog[] = [
  {
    id: "act_1",
    timestamp: "2026-05-27T09:30:00Z",
    type: "ghost_detected",
    title: "Ghost Alert Triggered",
    description: "Sarah Jenkins crossed the 7-day no-response threshold.",
    contactName: "Sarah Jenkins"
  },
  {
    id: "act_2",
    timestamp: "2026-05-26T15:20:00Z",
    type: "followup_sent",
    title: "AI Follow-up Sent",
    description: "Sent custom follow-up email to Alex Rivera via Gmail API.",
    contactName: "Alex Rivera"
  },
  {
    id: "act_3",
    timestamp: "2026-05-25T11:05:00Z",
    type: "snoozed",
    title: "Thread Snoozed",
    description: "Snoozed Devon Webb's thread for 3 days.",
    contactName: "Devon Webb"
  },
  {
    id: "act_4",
    timestamp: "2026-05-24T17:45:00Z",
    type: "crm_sync",
    title: "Gmail Sync Completed",
    description: "Scanned 143 threads. Identified 2 new threads awaiting reply.",
    contactName: "System"
  },
  {
    id: "act_5",
    timestamp: "2026-05-23T14:10:00Z",
    type: "reply_received",
    title: "New Reply Received",
    description: "Marc Andreessen replied: 'This concept of anti-ghosting is fascinating...'",
    contactName: "Marc Andreessen"
  }
];
