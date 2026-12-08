import { motion } from "framer-motion";

const states = {
  Idle: { color: "#10B981", scale: 1, duration: 4 },
  Listening: { color: "#06B6D4", scale: 1.08, duration: 1.2 },
  Thinking: { color: "#38BDF8", scale: 0.96, duration: 0.8 },
  "Executing Tool": { color: "#F59E0B", scale: 1.12, duration: 0.6 },
  Speaking: { color: "#10B981", scale: 1.06, duration: 0.5 },
};

export default function AiCoreOrb({ state = "Idle" }) {
  const config = states[state] ?? states.Idle;
  return (
    <div className="orb-wrap" aria-label={`Assistant ${state.toLowerCase()}`} role="img">
      <motion.div
        className="orb-halo"
        animate={{ scale: [1, config.scale, 1], opacity: [0.35, 0.72, 0.35] }}
        transition={{ duration: config.duration, repeat: Infinity, ease: "easeInOut" }}
        style={{ "--orb-color": config.color }}
      />
      <motion.div
        className="orb-core"
        animate={{ scale: [0.96, config.scale, 0.96], rotate: 360 }}
        transition={{
          scale: { duration: config.duration, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 24, repeat: Infinity, ease: "linear" },
        }}
        style={{ "--orb-color": config.color }}
      >
        <div className="orb-inner" />
        <div className="orb-ring ring-one" />
        <div className="orb-ring ring-two" />
      </motion.div>
      <div className="orb-grid" />
    </div>
  );
}
