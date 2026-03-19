import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Plus, Lightbulb, BookOpen, ClipboardList, Trash2, Sparkles } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { db } from '../../db';
import { nanoid, formatDate } from '../../utils/id';
import type { AIConversation, AIMessage } from '../../types';
import { useAppStore } from '../../stores/appStore';

const TOOLS = [
  { id: 'lesson_planner',  label: 'Lesson Planner',   icon: <BookOpen size={15} />,     color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', prompt: 'Help me create a detailed lesson plan.' },
  { id: 'mcq_generator',   label: 'MCQ Generator',    icon: <ClipboardList size={15} />, color: 'text-purple-600',  bg: 'bg-purple-50',  border: 'border-purple-200', prompt: 'Generate MCQ questions for a topic.' },
  { id: 'teaching_tips',   label: 'Teaching Tips',    icon: <Lightbulb size={15} />,    color: 'text-amber-600',   bg: 'bg-amber-50',   border: 'border-amber-200',  prompt: 'Give me effective teaching strategies.' },
  { id: 'general',         label: 'General Chat',     icon: <Bot size={15} />,          color: 'text-brand-blue',  bg: 'bg-blue-50',    border: 'border-blue-200',   prompt: 'How can I help you today?' },
];

const MOCK: Record<string, string[]> = {
  lesson_planner: ["Here's a structured lesson plan:\n\n**Lesson Title:** [Topic]\n**Duration:** 45 minutes\n\n**Learning Objectives:**\n• Students will understand the core concept\n• Students will be able to apply skills\n\n**Lesson Structure:**\n1. **Introduction (5 min)** — Hook activity\n2. **Direct Instruction (15 min)** — Key concepts\n3. **Guided Practice (15 min)** — Worked examples\n4. **Independent Practice (8 min)** — Student exercises\n5. **Closure (2 min)** — Summary & exit ticket\n\n**Assessment:** Formative quiz at end of class"],
  mcq_generator:  ["Here are 5 MCQ questions:\n\n**Q1.** [Question text]\n(A) Option 1  (B) Option 2 ✓  (C) Option 3  (D) Option 4\n\n**Q2.** [Question text]\n(A) Option 1 ✓  (B) Option 2  (C) Option 3  (D) Option 4\n\n**Q3.** [Question text]\n(A) Option 1  (B) Option 2  (C) Option 3 ✓  (D) Option 4\n\n*Difficulty: Medium*"],
  teaching_tips:  ["**Top 5 Effective Teaching Strategies:**\n\n1. **Active Recall** — Have students close books and recall key points\n2. **Spaced Repetition** — Review material at increasing intervals\n3. **Think-Pair-Share** — Students think alone, then discuss with a partner\n4. **Worked Examples** — Show complete solutions before practice\n5. **Immediate Feedback** — Address misconceptions right away\n\nResearch shows these improve retention by 40–60%."],
  general: ["I'm your AI teaching assistant! I can help you with:\n• Creating lesson plans\n• Generating quiz questions\n• Providing teaching strategies\n• Answering curriculum questions\n\nWhat would you like to work on today?", "That's a great question! Based on educational best practices, I'd suggest..."],
};

export function AIAssistantPage() {
  const { orgSettings } = useAppStore();
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [tool, setTool] = useState('general');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const load = () => db.aiConversations.orderBy('createdAt').reverse().toArray().then(setConversations);
  useEffect(() => { load(); }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const startConv = async (toolId: string) => {
    const t = TOOLS.find(x => x.id === toolId)!;
    const id = nanoid();
    const msg: AIMessage = { id: nanoid(), role: 'assistant', content: t.prompt, timestamp: new Date().toISOString() };
    await db.aiConversations.add({ id, title: `${t.label} — ${new Date().toLocaleDateString()}`, messages: [msg], tool: toolId as any, createdAt: new Date().toISOString() });
    setActiveId(id); setMessages([msg]); setTool(toolId); load();
  };

  const callAI = async (userMsg: string): Promise<string> => {
    if (orgSettings.aiApiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${orgSettings.aiApiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'gpt-3.5-turbo', messages: [{ role: 'system', content: 'You are an expert educational AI assistant.' }, ...messages.slice(-8).map(m => ({ role: m.role, content: m.content })), { role: 'user', content: userMsg }] }),
        });
        const data = await res.json();
        return data.choices[0].message.content;
      } catch {}
    }
    await new Promise(r => setTimeout(r, 700 + Math.random() * 500));
    const arr = MOCK[tool] || MOCK.general;
    return arr[Math.floor(Math.random() * arr.length)];
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg: AIMessage = { id: nanoid(), role: 'user', content: input, timestamp: new Date().toISOString() };
    const updated = [...messages, userMsg];
    setMessages(updated); setInput(''); setLoading(true);

    let convId = activeId;
    if (!convId) {
      convId = nanoid();
      await db.aiConversations.add({ id: convId, title: input.slice(0, 40), messages: updated, tool: tool as any, createdAt: new Date().toISOString() });
      setActiveId(convId);
    }

    try {
      const reply = await callAI(input);
      const assistantMsg: AIMessage = { id: nanoid(), role: 'assistant', content: reply, timestamp: new Date().toISOString() };
      const final = [...updated, assistantMsg];
      setMessages(final);
      await db.aiConversations.update(convId, { messages: final });
    } finally {
      setLoading(false); load();
    }
  };

  const deleteConv = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await db.aiConversations.delete(id);
    if (activeId === id) { setActiveId(null); setMessages([]); }
    load();
  };

  return (
    <div className="animate-fade-in flex flex-col" style={{ height: 'calc(100vh - 108px)' }}>
      <PageHeader title="AI Assistant" subtitle="Ask anything about teaching, lessons, and assessments" breadcrumb={['AI Assistant']} />

      {!orgSettings.aiApiKey && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4 text-sm text-amber-800">
          <Sparkles size={15} className="flex-shrink-0 mt-0.5" />
          <span>Running in demo mode with mock responses. Add your API key in <strong>Settings → AI Configuration</strong> to use a real model.</span>
        </div>
      )}

      <div className="flex gap-4 flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 flex flex-col gap-3 overflow-y-auto flex-shrink-0">
          {/* Tool buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            {TOOLS.map(t => (
              <button key={t.id} onClick={() => startConv(t.id)}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-center transition-all ${tool===t.id ? `${t.bg} ${t.border} ${t.color}` : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                <span>{t.icon}</span>
                <span className="text-[10px] font-medium leading-tight">{t.label}</span>
              </button>
            ))}
          </div>
          <button onClick={() => { setActiveId(null); setMessages([]); }} className="btn-primary justify-center text-xs py-2">
            <Plus size={13} /> New Chat
          </button>
          {/* History */}
          <div className="flex-1 overflow-y-auto space-y-1">
            {conversations.map(conv => (
              <div key={conv.id} onClick={() => { setActiveId(conv.id); setMessages(conv.messages); setTool(conv.tool || 'general'); }}
                className={`flex items-center gap-2 p-2.5 rounded-lg cursor-pointer transition-colors border ${activeId===conv.id ? 'bg-blue-50 border-brand-blue' : 'bg-white border-gray-100 hover:border-gray-200'}`}>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">{conv.title}</p>
                  <p className="text-[10px] text-gray-400">{formatDate(conv.createdAt)}</p>
                </div>
                <button onClick={e => deleteConv(conv.id, e)} className="text-gray-300 hover:text-red-500 p-0.5 transition-colors"><Trash2 size={11} /></button>
              </div>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div className="card flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sidebar-active to-brand-blue flex items-center justify-center mb-3">
                  <Bot size={26} className="text-white" />
                </div>
                <h3 className="text-sm font-semibold text-gray-700 mb-1">AI Teaching Assistant</h3>
                <p className="text-xs text-gray-400">Select a tool or start typing to get AI-powered help</p>
              </div>
            ) : messages.map(msg => (
              <div key={msg.id} className={`flex gap-2.5 ${msg.role==='user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${msg.role==='user' ? 'bg-brand-blue text-white' : 'bg-gradient-to-br from-sidebar-active to-brand-blue text-white'}`}>
                  {msg.role==='user' ? 'U' : <Bot size={13} />}
                </div>
                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
                  ${msg.role==='user'
                    ? 'bg-brand-blue text-white rounded-tr-sm'
                    : 'bg-gray-50 text-gray-800 border border-gray-100 rounded-tl-sm'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sidebar-active to-brand-blue flex items-center justify-center">
                  <Bot size={13} className="text-white" />
                </div>
                <div className="bg-gray-50 border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                  {[0,1,2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce-dot" style={{ animationDelay: `${i*0.2}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-gray-100 flex gap-2">
            <input
              className="input flex-1"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key==='Enter' && !e.shiftKey && send()}
              placeholder="Ask anything... (Enter to send)"
            />
            <button className="btn-primary px-3.5" onClick={send} disabled={!input.trim() || loading}>
              <Send size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
