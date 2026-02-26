import { motion, useScroll, useTransform } from "framer-motion";
import { UserPlus, Users, RefreshCw, CheckCircle } from "lucide-react";
import { useRef } from "react";
const steps = [
  {
    icon: UserPlus,
    title: "Citizen Submits Complaint",
    desc: "Register and file your grievance with details and supporting documents.",
  },
  {
    icon: Users,
    title: "Assigned to Field Officer",
    desc: "Complaint is automatically categorized and routed to the relevant department.",
  },
  {
    icon: RefreshCw,
    title: "Officer Updates Progress",
    desc: "Field officers investigate and update the resolution status in real-time.",
  },
  {
    icon: CheckCircle,
    title: "Citizen Tracks Resolution",
    desc: "Citizens receive updates and can track their complaint until resolution.",
  },
];
const ConnectorLine = ({ index }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.8", "start 0.4"],
  });
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.1], [0, 1]);
  const glowOpacity = useTransform(scrollYProgress, [0.5, 1], [0, 0.6]);
  return (
    <div
      ref={ref}
      className="hidden md:flex items-center justify-center absolute -right-[1.125rem] top-1/2 -translate-y-1/2 z-10 w-9 h-8"
    >
      <svg
        width="36"
        height="32"
        viewBox="0 0 36 32"
        fill="none"
        className="overflow-visible"
      >
        {/* Glow filter */}
        <defs>
          <filter
            id={`glow-${index}`}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background track */}
        <motion.path
          d="M 0 16 C 12 16, 12 16, 18 16 C 24 16, 24 16, 36 16"
          stroke="hsl(199 89% 48% / 0.1)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          style={{ opacity }}
        />

        {/* Animated draw line */}
        <motion.path
          d="M 0 16 C 12 16, 12 16, 18 16 C 24 16, 24 16, 36 16"
          stroke="hsl(199 89% 48% / 0.6)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          style={{ pathLength, opacity }}
          filter={`url(#glow-${index})`}
        />

        {/* Arrow head */}
        <motion.path
          d="M 30 12 L 36 16 L 30 20"
          stroke="hsl(199 89% 48% / 0.6)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: glowOpacity }}
          filter={`url(#glow-${index})`}
        />

        {/* Moving dot */}
        <motion.circle
          cy="16"
          r="2.5"
          fill="hsl(185 100% 60%)"
          style={{
            opacity: glowOpacity,
          }}
          animate={{ cx: [0, 36] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
            repeatDelay: 0.5,
          }}
          filter={`url(#glow-${index})`}
        />
      </svg>
    </div>
  );
};
const HowItWorks = () => {
  return (
    <section id="how-it-works" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-dark" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium text-primary">Process</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">How It Works</h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            A transparent four-step process from submission to resolution.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-9">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm text-center"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <step.icon className="w-7 h-7 text-primary" />
                <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-semibold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step.desc}
              </p>

              {i < steps.length - 1 && <ConnectorLine index={i} />}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default HowItWorks;
