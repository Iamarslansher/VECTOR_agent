import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";

export default function ControlBar({ onSend, disabled, onListeningChange, muted, onMuteChange }) {
  const [value, setValue] = useState("");
  const [listening, setListening] = useState(false);
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const recognitionRef = useRef(null);
  const callbacksRef = useRef({ onSend, onListeningChange });
  callbacksRef.current = { onSend, onListeningChange };

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return undefined;
    setSpeechAvailable(true);
    const recognition = new Recognition();
    let resultReceived = false;
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      resultReceived = true;
      setValue("");
      setListening(false);
      callbacksRef.current.onListeningChange(false);
      callbacksRef.current.onSend(transcript);
    };
    recognition.onerror = () => {
      setListening(false);
      callbacksRef.current.onListeningChange(false);
    };
    recognition.onend = () => {
      if (resultReceived) {
        resultReceived = false;
        return;
      }
      setListening(false);
      callbacksRef.current.onListeningChange(false);
    };
    recognitionRef.current = recognition;
    return () => recognition.stop();
  }, []);

  const submit = (event) => {
    event.preventDefault();
    const message = value.trim();
    if (!message || disabled) return;
    setValue("");
    onSend(message);
  };

  const toggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (listening) {
      recognition.stop();
      setListening(false);
      onListeningChange(false);
    } else {
      try {
        recognition.start();
        setListening(true);
        onListeningChange(true);
      } catch {
        setListening(false);
        onListeningChange(false);
      }
    }
  };

  return (
    <form className="control-bar" onSubmit={submit}>
      <button
        type="button"
        className={`icon-button mic-button ${listening ? "is-live" : ""}`}
        title={speechAvailable ? "Push to talk" : "Speech recognition is not available"}
        aria-label="Push to talk"
        disabled={!speechAvailable || disabled}
        onClick={toggleListening}
      >
        {listening ? <MicOff size={18} /> : <Mic size={18} />}
      </button>
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Send a command to VECTOR..."
        aria-label="Message VECTOR"
        disabled={disabled}
      />
      <button
        type="button"
        className="icon-button"
        title={muted ? "Enable voice output" : "Mute voice output"}
        aria-label={muted ? "Enable voice output" : "Mute voice output"}
        onClick={() => onMuteChange(!muted)}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
      <button type="submit" className="send-button" disabled={disabled || !value.trim()} aria-label="Send">
        <Send size={17} />
      </button>
      <span className="sr-only" aria-live="polite">
        {muted ? "Voice output muted" : "Voice output enabled"}
      </span>
      <div className="control-status">{listening ? "LISTENING" : "ENCRYPTED CHANNEL"}</div>
    </form>
  );
}
