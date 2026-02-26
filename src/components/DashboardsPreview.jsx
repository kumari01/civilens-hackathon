import { motion } from "framer-motion";
import { User, Building2, ShieldCheck, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
const dashboards = [
  {
    icon: User,
    title: "Citizen Dashboard",
    desc: "View submitted complaints, track status, receive notifications, and provide feedback on resolved issues.",
    color: "primary",
    href: "/login",
  },
  {
    icon: Building2,
    title: "Department Admin Dashboard",
    desc: "Manage assigned complaints, update progress, reassign tasks, and generate department-level reports.",
    color: "accent",
    href: "/dashboard",
  },
  {
    icon: ShieldCheck,
    title: "Super Admin Dashboard",
    desc: "System-wide overview with analytics, user management, department configuration, and escalation control.",
    color: "primary",
    href: "/login",
  },
];
const DashboardsPreview = () => {
  return (
    <section id="dashboards" className="relative py-24">
      <div className="absolute inset-0 bg-gradient-dark" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium text-primary">
            Access Control
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">
            Role-Based Dashboards
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Tailored interfaces for every stakeholder in the grievance redressal
            chain.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {dashboards.map((d, i) => (
            <motion.div
              key={d.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="group relative p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/40 transition-all duration-300 overflow-hidden"
            >
              {/* Subtle glow */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                  <d.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {d.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  {d.desc}
                </p>
                <Link
                  to={d.href}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
                >
                  Access Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default DashboardsPreview;
