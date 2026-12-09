import React, { useState, useRef, useEffect, useCallback } from "react";
import { MessageCircle, X, Send, User, Bot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Message = {
  id: string;
  sender: "bot" | "user";
  text: string;
};

type Intent =
  | "greeting"
  | "skills"
  | "projects"
  | "education"
  | "experience"
  | "research"
  | "contact"
  | "profile_summary"
  | "portfolio_overview"
  | "fresher_employability"
  | "describe_all"
  | "thanks"
  | "unknown";

const INTENT_PATTERNS: { intent: Intent; patterns: RegExp[] }[] = [
  {
    intent: "greeting",
    patterns: [
      /^(hi|hello|hey|howdy|sup|yo|greetings)\b/,
      /^good\s*(morning|afternoon|evening|day)/,
      /^what'?s\s*up/,
    ],
  },
  {
    intent: "skills",
    patterns: [
      /\b(skill|abilities|competenc|capable|proficien|expertise|what\s+(can|does)\s+(he|farhan)\s+(do|know)|technical|programming|language|python|java|php|tool|database|mysql|excel|canva|photoshop|linux|sqa|testing|tech\s*stack|technologies|software\s+(he\s+)?know|what\s+he\s+knows)\b/,
      /\b(good|proficient|capable|competent)\s+at\b/,
      /\bstrength/,
    ],
  },
  {
    intent: "projects",
    patterns: [
      /\b(project|deepfake|waste\s*manage|coffee\s*shop|banking\s*manage|capstone|what\s+(has|have)\s+(he|farhan)\s+(built|made|created|developed|worked\s+on)|portfolio\s+work|practical|hands[\s-]on|built|developed|created)\b/,
      /\bthesis\b/,
    ],
  },
  {
    intent: "education",
    patterns: [
      /\b(education|academic|study|studies|studied|university|diu|daffodil|school|loretto|degree|cgpa|gpa|a[\s-]?level|o[\s-]?level|qualification|diploma|bachelor|bsc|undergraduate|learning|coursework|major|graduated|graduation|college|institution)\b/,
      /\bwhere\s+(did|does)\s+(he|farhan)\s+stud/,
    ],
  },
  {
    intent: "experience",
    patterns: [
      /\b(experience|activit|club|volunteer|robotics|hackathon|iot|extracurricular|involvement|participate|membership|organization|community|team)\b/,
      /\b(data\s*science\s*club)\b/,
    ],
  },
  {
    intent: "research",
    patterns: [
      /\b(research|interest|machine\s*learning|ml\b|computer\s*vision|ai\s+security|image\s*forensic|deep\s*learning|neural|model)\b/,
      /\bwhat\s+is\s+(he|farhan)\s+research/,
    ],
  },
  {
    intent: "contact",
    patterns: [
      /\b(contact|email|phone|reach|hire|number|location|address|connect|get\s+in\s+touch|how\s+(can|do)\s+(i|we)\s+(contact|reach|email|call)|whatsapp|social\s*media|linkedin|github)\b/,
    ],
  },
  {
    intent: "fresher_employability",
    patterns: [
      /\b(fresher|employab|entry[\s-]?level|suitable|hire|hiring|job\s+ready|career|job\s+(sector|market)|why\s+(should|would)\s+(we|i)\s+(consider|hire)|good\s+fit|potential|ready\s+for\s+(work|job)|candidate|recruit|professional\s+fit)\b/,
      /\bhow\s+good/,
      /\bwhy\s+him\b/,
    ],
  },
  {
    intent: "profile_summary",
    patterns: [
      /\b(who\s+(is|are)\s+(farhan|you|he)|introduce|about\s+(farhan|him|yourself)|tell\s+me\s+about\s+(farhan|him|yourself)|background|overview|summary|summarize|brief|profile|describe\s+(farhan|him|yourself)|everything|all\s+about)\b/,
      /\byour\s+name\b/,
      /\bwhat\s+do\s+you\s+do\b/,
    ],
  },
  {
    intent: "portfolio_overview",
    patterns: [
      /\b(this\s+(portfolio|website|site|page)|portfolio\s+(about|overview|purpose)|what\s+is\s+this|purpose\s+of\s+this|about\s+this\s+(site|page|portfolio|website))\b/,
    ],
  },
  {
    intent: "describe_all",
    patterns: [
      /\b(describe\s+all|tell\s+(me\s+)?all|everything|all\s+of\s+(them|it|these)|each\s+of\s+them|give\s+me\s+everything|full\s+(overview|summary|profile)|complete\s+(overview|summary|profile))\b/,
    ],
  },
  {
    intent: "thanks",
    patterns: [
      /\b(thank|thanks|thx|ty|appreciated|helpful|great|awesome|nice|good\s+job|well\s+done)\b/,
      /^(ok|okay|got\s+it|understood|cool|perfect|alright)\b/,
    ],
  },
];

const RESPONSES: Record<Intent, string> = {
  greeting:
    "Hello! I'm Farhan's virtual assistant. I can help you learn about his skills, projects, education, experience, research interests, and contact details. Feel free to ask naturally — for example, 'What are his skills?' or 'How suitable is he for an entry-level role?'",

  skills:
    "Farhan's skills are grouped into:\n\n• Data & analysis: SQL, PostgreSQL, MySQL, Advanced Excel, Google Sheets, data cleaning, preprocessing, visualisation and ERD/DFD modelling\n• Programming: Python, R, Google Apps Script, Java, C, PHP, JavaScript and TypeScript\n• Machine learning & AI: image/text classification, transfer learning, EfficientNetV2, DistilRoBERTa, Grad-CAM and F1 evaluation\n• Engineering & QA: FastAPI, Docker Compose, MinIO, pytest, MERN, Next.js, Prisma, SQA testing, Git and Adobe/Canva tools\n\nHis strongest areas combine Python-based data and AI work with practical software engineering and QA.",

  projects:
    "Farhan's current and selected projects include:\n\n1. Data Acquisition & Dataset Pipeline (2026 – ongoing) — auditable raw-data storage, provenance tracking, SHA-256 hashes and exact/normalised/near-duplicate detection with Python, PostgreSQL, MinIO and Docker.\n2. Care Guide AI (2026) — AI-powered invoice document intelligence using FastAPI, PostgreSQL/pgvector and React.\n3. IP3 1-Click Multiposter (2026) — contributed to this private, company-owned internship project. Its source code is not public.\n4. Explainable Multimodal Deepfake Detection (2025–2026) — EfficientNetV2-S, DistilRoBERTa and Grad-CAM for explainable image/text detection, with an F1 score of 0.912.\n\nHis public repositories are available at github.com/farhan22025.",

  education:
    "Farhan's academic background:\n\n• B.Sc. in Software Engineering — Data Science major, Daffodil International University (2022–2026), CGPA: 3.09/4.00.\n• Thesis: A Multimodal Deep Learning Framework for Explainable Deepfake Image and AI-Generated Text Detection.\n• Cambridge A Levels — St. Loretto School & College (2021), GPA: 4.00/5.00.\n• Cambridge O Levels — St. Loretto School & College (2018), Science.",

  experience:
    "Farhan's professional experience:\n\n• Software Engineer Intern — IP3 Consulting Limited, Dhaka (Jun–Sep 2026, four months). He built Google Apps Script procurement workflows, consolidated UN opportunity records in Google Sheets, designed the IP3_GFB_V1 Gulshan restaurant dataset and 12-category taxonomy, improved duplicate/time-zone/document handling, debugged production scripts, and supported application testing, documentation and product development.\n• DIU Data Science Club — applied SQL, Python, data analysis and machine-learning work.\n• DIU Robotics Club — member from 2024 to 2026.\n• Volunteer at technology events and hackathons.\n\nHis internship experience strengthened practical AI, automation, data quality, testing and research-based software delivery.",

  research:
    "Farhan's research interests span Machine Learning, Computer Vision, Deepfake Detection, AI Security, and Image Forensics. His current thesis involves building a lightweight offline ML model for detecting manipulated images — specifically designed for low-resource environments where internet access may be limited. This work applies image processing and classification techniques for efficient, accessible detection.",

  contact:
    "You can reach Farhan through:\n\n• Email: f05076963@gmail.com\n• Main phone: +880 1610 772313\n• WhatsApp only: 01410772313 — https://wa.me/8801410772313\n• LinkedIn: https://www.linkedin.com/in/farhan-alam-9b8654406/\n• GitHub: https://github.com/farhan22025\n• Location: Dhaka, Bangladesh",

  profile_summary:
    "Farhan Alam is a Software Engineering graduate in Data Science from Daffodil International University, based in Dhaka. He has practical experience in data collection, dataset design, machine learning, software testing and product development.\n\nHe recently completed a four-month AI and product-development internship at IP3 Consulting Limited and completed undergraduate research on explainable multimodal deepfake detection. His current work includes an ongoing data acquisition and dataset pipeline plus AI document-intelligence and automation projects.\n\nHe is seeking opportunities in data engineering, machine learning, applied AI and software engineering.",

  portfolio_overview:
    "This portfolio is a professional showcase of Farhan's education, technical skills, projects, research, and contact information. It is designed to help employers and recruiters quickly understand his profile, strengths, and readiness for entry-level opportunities in software engineering and data science. You can explore each section through the navigation or ask me any questions about his background.",

  fresher_employability:
    "Farhan is well positioned for entry-level and junior roles in software engineering, data, applied AI and ML. His profile combines a B.Sc. degree, a 3.09 CGPA, completed multimodal AI research, a four-month professional internship and ongoing repository projects.\n\nHis practical strengths include Python, SQL, PostgreSQL, data pipeline design, FastAPI, machine-learning evaluation, Google Apps Script automation, Docker, SQA testing and technical documentation. He can bring both research reasoning and real-world implementation to junior developer, data analyst, data engineering or ML assistant roles.",

  describe_all:
    "Here's Farhan's current profile:\n\n• Education: B.Sc. Software Engineering (Data Science major), DIU, CGPA 3.09/4.00.\n• Experience: four-month AI and product-development internship at IP3 Consulting Limited.\n• Skills: Python, SQL, PostgreSQL, data pipelines, FastAPI, Docker, machine learning, Apps Script, MERN, Next.js, testing and documentation.\n• Projects: ongoing data acquisition pipeline, Care Guide AI, private company-owned IP3 automation work and explainable multimodal deepfake detection.\n• Research: EfficientNetV2-S, DistilRoBERTa, Grad-CAM and explainable AI; thesis image model achieved 0.912 F1.\n• Contact: +880 1610 772313, WhatsApp 01410772313 and LinkedIn farhan-alam-9b8654406.",

  thanks:
    "You're welcome! If you have any more questions about Farhan's background, skills, or how to get in touch, feel free to ask anytime.",

  unknown: "",
};

const FALLBACK_RESPONSE =
  "I can help you with information about Farhan's skills, projects, education, experience, research interests, contact details, or an overall profile summary. You can ask naturally — for example:\n\n• 'What are his skills?'\n• 'Tell me about his projects'\n• 'How suitable is he for an entry-level role?'\n• 'Summarize his profile'\n\nWhat would you like to know?";

const FOLLOWUP_KEYWORDS: { keywords: RegExp; intent: Intent }[] = [
  { keywords: /\b(skill|abilities)\b/, intent: "skills" },
  { keywords: /\b(project|work)\b/, intent: "projects" },
  { keywords: /\b(education|academic|study|qualification)\b/, intent: "education" },
  { keywords: /\b(experience|activit|club)\b/, intent: "experience" },
  { keywords: /\b(research|ml|ai)\b/, intent: "research" },
  { keywords: /\b(contact|email|phone|reach)\b/, intent: "contact" },
  { keywords: /\b(profile|summary|background|overview)\b/, intent: "profile_summary" },
  { keywords: /\b(portfolio|website|site)\b/, intent: "portfolio_overview" },
  { keywords: /\b(fresher|hire|employ|job|entry)\b/, intent: "fresher_employability" },
];

function classifyIntent(input: string, lastBotIntent: Intent | null): Intent {
  const q = input.toLowerCase().trim();

  for (const { intent, patterns } of INTENT_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(q)) return intent;
    }
  }

  if (lastBotIntent !== null) {
    const shortInput = q.length < 30;

    if (shortInput) {
      for (const { keywords, intent } of FOLLOWUP_KEYWORDS) {
        if (keywords.test(q)) return intent;
      }

      if (/^(yes|yeah|yep|sure|please|go\s+ahead|continue|more|next|and)\b/.test(q)) {
        if (lastBotIntent === "describe_all" || lastBotIntent === "profile_summary") {
          return "skills";
        }
        return "describe_all";
      }

      if (/\b(what\s+about|how\s+about|and\s+the|also|then)\b/.test(q)) {
        for (const { keywords, intent } of FOLLOWUP_KEYWORDS) {
          if (keywords.test(q)) return intent;
        }
      }

      const singleWordIntents: Record<string, Intent> = {
        skills: "skills",
        skill: "skills",
        projects: "projects",
        project: "projects",
        education: "education",
        academics: "education",
        academic: "education",
        experience: "experience",
        activities: "experience",
        research: "research",
        contact: "contact",
        email: "contact",
        phone: "contact",
        portfolio: "portfolio_overview",
        website: "portfolio_overview",
        profile: "profile_summary",
        summary: "profile_summary",
        background: "profile_summary",
        fresher: "fresher_employability",
      };

      const words = q.replace(/[^a-z\s]/g, "").split(/\s+/);
      if (words.length <= 2) {
        for (const w of words) {
          if (singleWordIntents[w]) return singleWordIntents[w];
        }
      }
    }
  }

  if (/\b(tell|describe|explain|show|give|share|list)\b/.test(q) && q.length < 50) {
    for (const { keywords, intent } of FOLLOWUP_KEYWORDS) {
      if (keywords.test(q)) return intent;
    }
  }

  return "unknown";
}

const INITIAL_MESSAGE: Message = {
  id: "1",
  sender: "bot",
  text: "Hi there! I'm Farhan's virtual assistant. I can help you learn about his skills, projects, education, experience, and more. Feel free to ask naturally — what would you like to know?",
};

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [lastBotIntent, setLastBotIntent] = useState<Intent | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const BASE_URL = import.meta.env.BASE_URL.replace(/\/$/, "");

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen, isTyping]);

  const handleSend = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: inputValue.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      const intent = classifyIntent(userMessage.text, lastBotIntent);
      const responseText = intent === "unknown" ? FALLBACK_RESPONSE : RESPONSES[intent];

      setLastBotIntent(intent === "unknown" ? lastBotIntent : intent);

      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        sender: "bot",
        text: responseText,
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  }, [inputValue, lastBotIntent]);

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-primary to-secondary text-white rounded-2xl shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 hover:scale-105 transition-all duration-300 flex items-center justify-center group"
            aria-label="Open chat"
          >
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-12 right-0 bg-card border border-border text-foreground px-3 py-1.5 rounded-xl text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg">
              Chat with Assistant
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 h-[500px] max-h-[80vh] flex flex-col bg-card border border-card-border shadow-2xl rounded-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/10 to-secondary/10 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={`${BASE_URL}/chatbot-avatar.jpg`}
                    alt="Bot Avatar"
                    className="w-10 h-10 rounded-xl object-cover border-2 border-primary/30"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-card rounded-full"></span>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground text-sm">Farhan's Assistant</h3>
                  <p className="text-xs text-muted-foreground">Online</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-lg hover:bg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${msg.sender === 'user' ? 'bg-secondary/20 text-secondary' : 'bg-primary/20 text-primary'}`}>
                    {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  <div
                    className={`px-4 py-2.5 rounded-2xl max-w-[78%] text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-br from-primary to-secondary text-white rounded-br-md'
                        : 'bg-muted text-foreground rounded-bl-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-end gap-2">
                  <div className="w-7 h-7 rounded-lg bg-primary/20 text-primary flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-muted text-foreground flex items-center gap-1.5">
                    <motion.div className="w-1.5 h-1.5 bg-primary rounded-full" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                    <motion.div className="w-1.5 h-1.5 bg-primary rounded-full" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }} />
                    <motion.div className="w-1.5 h-1.5 bg-primary rounded-full" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-border bg-card">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask about Farhan..."
                  className="w-full bg-muted/50 border border-border rounded-xl py-2.5 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 text-foreground placeholder:text-muted-foreground transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="absolute right-1.5 p-1.5 bg-gradient-to-br from-primary to-secondary text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-primary/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
