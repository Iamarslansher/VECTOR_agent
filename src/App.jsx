import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, Brain, Check, Code2, ExternalLink, Pin, PinOff, ShieldCheck,
  Sparkles, TerminalSquare, X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import AiCoreOrb from "./components/AiCoreOrb.jsx";
import ControlBar from "./components/ControlBar.jsx";
import MemoryDrawer from "./components/MemoryDrawer.jsx";
import PersonaSelector from "./components/PersonaSelector.jsx";

const toolLabels = {
  open_app: "Opening desktop app",
  open_url: "Opening secure link",
  save_memory: "Saving persistent memory",
  read_clipboard: "Reading clipboard",
  system_status: "Checking system status",
};

export default function App() {
  const [state, setState] = useState("Idle");
  const [messages, setMessages] = useState([]);
  const [memory, setMemory] = useState([]);
  const [persona, setPersona] = useState("JARVIS Tactical");
  const [drawer, setDrawer] = useState("");
  const [pinned, setPinned] = useState(false);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    Promise.all([window.vector.getMemory(), window.vector.getHistory(), window.vector.getSettings()])
      .then(([savedMemory, history, settings]) => {
        setMemory(savedMemory);
        setMessages(history.slice(-12).flatMap((item) => [
          { role: "user", text: item.user },
          { role: "assistant", text: item.assistant },
        ]));
        setPersona(settings.persona);
        setPinned(settings.pinned);
        setMuted(Boolean(settings.muted));
      })
      .catch((cause) => setError(cause.message));
  }, []);

  const refreshMemory = useCallback(async () => setMemory(await window.vector.getMemory()), []);
  const handleSend = useCallback(async (text) => {
    if (!text?.trim() || state === "Thinking" || state === "Executing Tool") return;
    const userMessage = { role: "user", text: text.trim() };
    setMessages((current) => [...current, userMessage]);
    setState("Thinking");
    setError("");
    try {
      const result = await window.vector.sendMessage(text.trim(), persona);
      if (result.toolEvents.length) {
        for (const event of result.toolEvents) {
          setState("Executing Tool");
          setToast(`${event.success ? "✓" : "!"} ${toolLabels[event.name] ?? event.name}${event.success ? "" : ` — ${event.error}`}`);
          if (event.name === "save_memory" && event.success) await refreshMemory();
          await new Promise((resolve) => setTimeout(resolve, 1200));
        }
      }
      setMessages((current) => [...current, { role: "assistant", text: result.text }]);
      setState("Speaking");
      window.speechSynthesis?.cancel();
      if (!muted) {
        const utterance = new SpeechSynthesisUtterance(result.text);
        utterance.onend = () => setState("Idle");
        window.speechSynthesis?.speak(utterance);
      } else {
        setState("Idle");
      }
    } catch (cause) {
      setError(cause.message || "Unable to contact the assistant.");
      setState("Idle");
    }
  }, [muted, persona, refreshMemory, state]);

  const changePersona = async (nextPersona) => {
    setPersona(nextPersona);
    try {
      await window.vector.setPersona(nextPersona);
    } catch (cause) {
      setError(cause.message);
    }
  };

  const deleteMemory = async (id) => {
    try {
      setMemory(await window.vector.deleteMemory(id));
    } catch (cause) {
      setError(cause.message);
    }
  };

  const saveMemory = async (fact) => {
    try {
      await window.vector.addMemory(fact);
      await refreshMemory();
    } catch (cause) {
      setError(cause.message);
    }
  };

  const changeMuted = async (nextMuted) => {
    setMuted(nextMuted);
    if (nextMuted) window.speechSynthesis?.cancel();
    try {
      await window.vector.setMuted(nextMuted);
    } catch (cause) {
      setError(cause.message);
    }
  };

  const togglePin = async () => {
    try {
      setPinned(await window.vector.togglePin());
    } catch (cause) {
      setError(cause.message);
    }
  };

  return (
    <main className="app-shell">
      <header className="titlebar">
        <div className="brand"><div className="brand-mark">V</div><span>VECTOR <b>AI</b></span><i>PERSONAL INTELLIGENCE</i></div>
        <div className="window-controls">
          <button className={`window-button ${pinned ? "active" : ""}`} onClick={togglePin} title="Toggle always on top" aria-label="Toggle always on top">
            {pinned ? <Pin size={14} /> : <PinOff size={14} />}
          </button>
          <button className="window-button" onClick={() => window.vector.minimize()} aria-label="Minimize"><span>—</span></button>
          <button className="window-button close" onClick={() => window.vector.close()} aria-label="Close"><X size={16} /></button>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-rail">
          <div className="rail-caption">INTERFACE</div>
          <button className={drawer === "memory" ? "rail-button selected" : "rail-button"} onClick={() => setDrawer(drawer === "memory" ? "" : "memory")}>
            <Brain size={18} /><span>Memory</span><b>{memory.length}</b>
          </button>
          <button className={drawer === "tools" ? "rail-button selected" : "rail-button"} onClick={() => setDrawer(drawer === "tools" ? "" : "tools")}>
            <TerminalSquare size={18} /><span>Capabilities</span>
          </button>
          <div className="rail-bottom"><ShieldCheck size={16} /><span>LOCAL<br />& SECURE</span></div>
        </aside>

        <section className="main-stage">
          <div className="stage-topline">
            <div className="system-state"><span className={`status-dot ${state !== "Idle" ? "active" : ""}`} /> SYSTEM {state.toUpperCase()}</div>
            <PersonaSelector value={persona} onChange={changePersona} />
          </div>
          <div className="core-stage">
            <div className="orbit-label label-left"><span>NEURAL LINK</span><b>STABLE</b></div>
            <div className="orbit-label label-right"><span>CORE TEMP</span><b>OPTIMAL</b></div>
            <AiCoreOrb state={state} />
            <div className="core-caption">
              <div className="eyebrow">{state === "Idle" ? "AWAITING INPUT" : state.toUpperCase()}</div>
              <h1>At your service.</h1>
              <p>Intelligence, ready when you are.</p>
            </div>
          </div>
          <div className="conversation">
            <AnimatePresence initial={false}>
              {messages.slice(-4).map((message, index) => (
                <motion.div key={`${messages.length - 4 + index}-${message.role}`} className={`message ${message.role}`}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <span>{message.role === "user" ? "YOU" : "VECTOR"}</span><p>{message.text}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="command-area">
            <ControlBar onSend={handleSend} disabled={state === "Thinking" || state === "Executing Tool"} onListeningChange={(listening) => setState(listening ? "Listening" : "Idle")} muted={muted} onMuteChange={changeMuted} />
            <div className="footer-note"><span>GEMINI 2.5 FLASH</span><span>·</span><span>YOUR DATA STAYS ON THIS DEVICE</span></div>
          </div>
        </section>

        <aside className="right-panel">
          <div className="panel-section">
            <div className="panel-title"><Activity size={15} /> LIVE SYSTEM</div>
            <div className="metric"><span>ASSISTANT</span><b className="metric-live">ONLINE</b></div>
            <div className="metric"><span>MEMORIES</span><b>{memory.length} STORED</b></div>
            <div className="metric"><span>PERSONA</span><b>{persona.toUpperCase()}</b></div>
          </div>
          <div className="panel-section capabilities-summary">
            <div className="panel-title"><Sparkles size={15} /> SAFE TOOLKIT</div>
            {[
              [ExternalLink, "Open approved apps & HTTPS"],
              [Brain, "Persistent user memory"],
              [Code2, "Clipboard & system status"],
            ].map(([Icon, text]) => <div className="capability" key={text}><Icon size={14} /><span>{text}</span><Check size={13} className="cap-check" /></div>)}
          </div>
          <div className="right-bottom"><span className="pulse-small" /> ALL SYSTEMS OPERATIONAL</div>
        </aside>
      </div>

      <AnimatePresence>
        {drawer === "memory" && <MemoryDrawer memories={memory} onDelete={deleteMemory} onSave={saveMemory} onClose={() => setDrawer("")} />}
        {drawer === "tools" && (
          <motion.aside className="drawer tools-drawer" initial={{ x: 360, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 360, opacity: 0 }}>
            <div className="drawer-heading"><div className="panel-title"><TerminalSquare size={16} /> AVAILABLE TOOLS</div><button className="icon-button" onClick={() => setDrawer("")}><X size={17} /></button></div>
            <p className="panel-hint">Actions are restricted to a fixed allowlist. No arbitrary shell access.</p>
            {["Open apps: VS Code, Chrome, Notepad, Calculator, Terminal, Explorer", "Open HTTPS links", "Save and recall user memories", "Read clipboard text on request", "Report basic device status"].map((item) => <div className="tool-row" key={item}><Check size={14} />{item}</div>)}
          </motion.aside>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && <motion.div className="tool-toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}><ShieldCheck size={16} />{toast}</motion.div>}
      </AnimatePresence>
      {error && <div role="alert" className="error-toast"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
    </main>
  );
}
