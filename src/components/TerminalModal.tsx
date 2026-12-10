import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { TERMINAL_COMMANDS } from '../data/portfolioData';
import type { Lang } from '../data/portfolioData';

interface LogEntry {
  id: number;
  command: string;
  lines: string[];
}

const QUICK_COMMANDS = ['help', 'about', 'skills', 'projects', 'media', 'vps', 'contact', 'clear'];

export function TerminalModal({ lang }: { lang: Lang }) {
  const isId = lang === 'id';
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<LogEntry[]>([
    {
      id: 1,
      command: 'neofetch',
      lines: TERMINAL_COMMANDS.about,
    },
  ]);
  const nextIdRef = useRef(2);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const executeCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear' || cmd === 'cls') {
      setHistory([]);
      setInput('');
      return;
    }

    const mappedKey = cmd === 'whoami' ? 'about' : cmd === 'hire' ? 'contact' : cmd;
    const output = TERMINAL_COMMANDS[mappedKey] ?? [
      isId
        ? `Perintah '${cmd}' tidak ditemukan. Ketik 'help' untuk daftar perintah.`
        : `Command '${cmd}' not found. Type 'help' to list available commands.`,
    ];

    const entryId = nextIdRef.current++;
    setHistory((prev) => [...prev, { id: entryId, command: raw.trim(), lines: output }]);
    setInput('');
  };

  return (
    <div className="bg-slate-950/95 text-slate-100 rounded-2xl border border-slate-800 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.45)] overflow-hidden font-mono-tech">
      {/* Sleek macOS Glass Terminal Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-400/90" />
          <span className="w-3 h-3 rounded-full bg-amber-300/90" />
          <span className="w-3 h-3 rounded-full bg-emerald-400/90" />
          <span className="ml-2 text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <TerminalIcon className="w-3.5 h-3.5 text-teal-400" />
            lukman@null.cloud: ~ (bash)
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          VPS ONLINE
        </span>
      </div>

      {/* Quick Command Pills */}
      <div className="flex flex-wrap gap-1.5 px-4 py-2.5 bg-slate-950/80 border-b border-white/8">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => executeCommand(cmd)}
            className="px-2.5 py-1 rounded-full bg-white/8 hover:bg-teal-500 hover:text-slate-950 text-[11px] font-semibold text-slate-300 cursor-pointer transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Output Stream */}
      <div className="p-4 h-64 sm:h-72 overflow-y-auto glass-scroll space-y-3 text-xs sm:text-sm leading-relaxed">
        {history.length === 0 && (
          <div className="text-slate-500">
            {isId ? "Layar dibersihkan. Ketik 'help' untuk bantuan." : "Terminal cleared. Type 'help'."}
          </div>
        )}
        {history.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="text-teal-300 font-semibold">
              <span className="text-emerald-400">lukman@null.cloud</span>:~$ {entry.command}
            </div>
            {entry.lines.map((line, i) => (
              <div key={i} className="text-slate-200 whitespace-pre-wrap pl-2">
                {line}
              </div>
            ))}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input Prompt */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeCommand(input);
        }}
        className="flex items-center gap-2 px-4 py-2.5 bg-slate-900/90 border-t border-white/10"
      >
        <span className="text-emerald-400 text-xs sm:text-sm font-bold shrink-0">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isId ? "Ketik perintah (mis. help, projects)..." : "Type command (e.g. help, projects)..."}
          className="flex-1 bg-transparent text-white text-xs sm:text-sm outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          className="px-3.5 py-1 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
        >
          RUN
        </button>
      </form>
    </div>
  );
}
