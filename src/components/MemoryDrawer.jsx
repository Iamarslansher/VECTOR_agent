import { motion } from "framer-motion";
import { Brain, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";

export default function MemoryDrawer({ memories, onDelete, onSave, onClose }) {
  const [fact, setFact] = useState("");
  const save = async (event) => {
    event.preventDefault();
    if (!fact.trim()) return;
    await onSave(fact.trim());
    setFact("");
  };

  return (
    <motion.aside
      className="drawer"
      initial={{ x: 360, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 360, opacity: 0 }}
      transition={{ type: "spring", damping: 26, stiffness: 220 }}
      aria-label="Persistent memory"
    >
      <div className="drawer-heading">
        <div className="panel-title"><Brain size={16} /> MEMORY BANK</div>
        <button className="icon-button" onClick={onClose} aria-label="Close memory"><X size={17} /></button>
      </div>
      <p className="panel-hint">Facts VECTOR can recall across sessions.</p>
      <form className="memory-add" onSubmit={save}>
        <input value={fact} onChange={(event) => setFact(event.target.value)} maxLength={500} placeholder="Add a preference or note..." />
        <button className="icon-button" aria-label="Save memory" type="submit"><Plus size={17} /></button>
      </form>
      <div className="memory-list">
        {memories.length === 0 ? (
          <div className="empty-note">No saved memories yet. Tell VECTOR to remember something.</div>
        ) : memories.map((item) => (
          <article className="memory-item" key={item.id}>
            <p>{item.fact}</p>
            <button className="icon-button delete-button" onClick={() => onDelete(item.id)} aria-label="Delete memory">
              <Trash2 size={14} />
            </button>
          </article>
        ))}
      </div>
    </motion.aside>
  );
}
