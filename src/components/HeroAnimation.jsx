import { motion } from "framer-motion";
import {
  Send,
  CheckCircle2,
  FileText,
  Clock,
  Wrench,
  Wifi,
} from "lucide-react";
const HeroAnimation = () => {
  return (
    <div className="relative w-full h-[460px] flex items-center justify-center">
      {/* Subtle glow behind */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* Phone frame */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative w-60 h-[430px] rounded-[2rem] border-2 border-border/60 bg-card/80 backdrop-blur-xl overflow-hidden shadow-2xl shadow-primary/10"
      >
        {/* Notch */}
        <div className="h-8 bg-secondary/50 flex items-center justify-center relative">
          <div className="w-20 h-1.5 rounded-full bg-muted-foreground/20" />
          <Wifi className="absolute right-3 w-3 h-3 text-muted-foreground/40" />
        </div>

        {/* App header */}
        <div className="px-4 py-2.5 border-b border-border/30 flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-primary/20 flex items-center justify-center">
            <FileText className="w-3 h-3 text-primary" />
          </div>
          <span className="text-[11px] font-semibold text-foreground">
            CiviLens
          </span>
        </div>

        {/* Screen content */}
        <div className="px-4 py-3 space-y-2.5">
          {/* Step 1: Typing complaint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="text-[9px] font-medium text-muted-foreground uppercase tracking-wider"
          >
            New Complaint
          </motion.div>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ delay: 0.8, duration: 1.2, ease: "easeInOut" }}
            className="h-7 rounded-md bg-secondary/60 border border-border/40 overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="px-2 py-1.5 text-[10px] text-muted-foreground truncate"
            >
              Road damage near sector 12...
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "65%" }}
            transition={{ delay: 1.6, duration: 0.8, ease: "easeInOut" }}
            className="h-7 rounded-md bg-secondary/60 border border-border/40 overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              className="px-2 py-1.5 text-[10px] text-muted-foreground truncate"
            >
              📍 Sector 12, Gurugram
            </motion.div>
          </motion.div>

          {/* Step 2: Submit button press */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.5, duration: 0.4 }}
          >
            <motion.div
              animate={{ scale: [1, 0.93, 1] }}
              transition={{ delay: 3.2, duration: 0.25 }}
              className="flex items-center justify-center gap-1.5 h-7 rounded-md bg-primary text-primary-foreground text-[10px] font-semibold glow-primary cursor-pointer"
            >
              <Send className="w-3 h-3" />
              Submit Complaint
            </motion.div>
          </motion.div>

          {/* Step 3: Complaint card with live status updates */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 3.8, duration: 0.5, ease: "easeOut" }}
            className="mt-1 p-2.5 rounded-lg border border-primary/30 bg-primary/5 space-y-2"
          >
            {/* Complaint ID */}
            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-bold text-foreground">
                  GR-2026-0847
                </div>
                <div className="text-[8px] text-muted-foreground">
                  Road damage near sector 12
                </div>
              </div>
            </div>

            {/* Status timeline animation */}
            <div className="space-y-1.5 pt-1 border-t border-border/20">
              {/* Status 1: Submitted */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 4.5, duration: 0.3 }}
                className="flex items-center gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                <span className="text-[8px] text-muted-foreground flex-1">
                  Complaint Submitted
                </span>
                <Clock className="w-2.5 h-2.5 text-accent" />
              </motion.div>

              {/* Status 2: Assigned */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 5.5, duration: 0.3 }}
                className="flex items-center gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="text-[8px] text-muted-foreground flex-1">
                  Assigned to Officer
                </span>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 5.8, type: "spring" }}
                >
                  <Wrench className="w-2.5 h-2.5 text-primary" />
                </motion.div>
              </motion.div>

              {/* Status 3: In Progress */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 6.5, duration: 0.3 }}
                className="flex items-center gap-2"
              >
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ delay: 6.5, duration: 1, repeat: 2 }}
                  className="w-1.5 h-1.5 rounded-full bg-yellow-400"
                />
                <span className="text-[8px] text-muted-foreground flex-1">
                  Work In Progress
                </span>
              </motion.div>

              {/* Status 4: Resolved */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 8, duration: 0.3 }}
                className="flex items-center gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                <span className="text-[8px] font-medium text-foreground flex-1">
                  Resolved ✓
                </span>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 8.3, type: "spring", stiffness: 300 }}
                >
                  <CheckCircle2 className="w-3 h-3 text-green-400" />
                </motion.div>
              </motion.div>
            </div>

            {/* Final resolved badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 8.8, duration: 0.4, type: "spring" }}
              className="flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-green-500/10 border border-green-500/20"
            >
              <CheckCircle2 className="w-3 h-3 text-green-400" />
              <span className="text-[9px] font-semibold text-green-400">
                Complaint Resolved
              </span>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
export default HeroAnimation;
