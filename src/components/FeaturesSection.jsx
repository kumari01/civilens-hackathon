import { motion } from "framer-motion";
import {
  Fingerprint,
  MapPin,
  Brain,
  ShieldCheck,
  GitBranch,
  BarChart3,
} from "lucide-react";
const features = [
  {
    icon: Fingerprint,
    title: "Aadhaar OTP Login",
    desc: "Secure citizen authentication via Aadhaar-linked OTP verification.",
  },
  {
    icon: MapPin,
    title: "Real-time Tracking",
    desc: "Track your complaint status live with geo-tagged updates.",
  },
  {
    icon: Brain,
    title: "AI Categorization",
    desc: "Intelligent auto-classification of complaints to the right department.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Data",
    desc: "End-to-end encryption ensuring citizen data privacy and security.",
  },
  {
    icon: GitBranch,
    title: "Transparent Workflow",
    desc: "Full visibility into the complaint lifecycle and decision trail.",
  },
  {
    icon: BarChart3,
    title: "Dashboard Monitoring",
    desc: "Comprehensive analytics dashboards for admins and departments.",
  },
];
const FeaturesSection = () => {
  return (
    <section id="features" className="relative py-24">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium text-accent">Capabilities</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">
            Platform Features
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Built with modern technology for efficient governance.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="group relative p-6 rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm hover:border-primary/40 transition-all duration-500 overflow-hidden"
            >
              {/* Glow effect on hover */}
              <div
                className="absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), hsl(199 89% 48% / 0.08), transparent 40%)",
                }}
              />
              <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none glow-primary" />

              <div className="relative z-10">
                <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:shadow-[0_0_20px_hsl(199_89%_48%/0.2)] transition-all duration-500">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {f.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default FeaturesSection;
