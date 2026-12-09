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
    <div className="bg-[#0b0f17] text-zinc-100 rounded-xl border-[2.5px] border-black nb-shadow overflow-hidden font-mono-tech">
      {/* Terminal Window Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-zinc-900 border-b-2 border-black">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#FF6B6B] border border-black" />
          <span className="w-3 h-3 rounded-full bg-[#FFE66D] border border-black" />
          <span className="w-3 h-3 rounded-full bg-[#4ECDC4] border border-black" />
          <span className="ml-2 text-xs font-bold text-zinc-300 flex items-center gap-1.5">
            <TerminalIcon className="w-3.5 h-3.5 text-[#4ECDC4]" />
            lukman@nullsanz: ~ (bash)
          </span>
        </div>
        <span className="text-[11px] font-bold text-[#22c55e]">● VPS ONLINE</span>
      </div>

      {/* Quick Chips */}
      <div className="flex flex-wrap gap-1.5 px-3.5 py-2 bg-zinc-950 border-b border-zinc-800">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => executeCommand(cmd)}
            className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-[#4ECDC4] hover:text-black text-[11px] font-bold border border-zinc-700 cursor-pointer transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Output Stream */}
      <div className="p-3.5 h-64 sm:h-72 overflow-y-auto nb-scroll space-y-3 text-xs sm:text-sm leading-relaxed">
        {history.length === 0 && (
          <div className="text-zinc-500">
            {isId ? "Layar dibersihkan. Ketik 'help' untuk bantuan." : "Terminal cleared. Type 'help'."}
          </div>
        )}
        {history.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="text-[#4ECDC4] font-bold">
              <span className="text-[#22c55e]">lukman@nullsanz</span>:~$ {entry.command}
            </div>
            {entry.lines.map((line, i) => (
              <div key={i} className="text-zinc-200 whitespace-pre-wrap pl-2">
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
        className="flex items-center gap-2 px-3.5 py-2.5 bg-zinc-900 border-t border-zinc-800"
      >
        <span className="text-[#22c55e] text-xs sm:text-sm font-bold shrink-0">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isId ? "Ketik perintah (mis. help, projects)..." : "Type command (e.g. help, projects)..."}
          className="flex-1 bg-transparent text-white text-xs sm:text-sm outline-none placeholder:text-zinc-500"
        />
        <button
          type="submit"
          className="px-3 py-1 rounded bg-[#FFE66D] text-black font-black text-xs border border-black cursor-pointer"
        >
          RUN
        </button>
      </form>
    </div>
  );
}
