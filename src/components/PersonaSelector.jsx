import { ChevronDown, UserRound } from "lucide-react";

const personas = ["JARVIS Tactical", "Coding Mentor", "Chill Companion"];

export default function PersonaSelector({ value, onChange }) {
  return (
    <label className="persona-select">
      <UserRound size={15} />
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Assistant persona">
        {personas.map((persona) => <option key={persona}>{persona}</option>)}
      </select>
      <ChevronDown size={14} className="select-chevron" />
    </label>
  );
}
