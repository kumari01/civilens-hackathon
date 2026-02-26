import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import HeroAnimation from "./HeroAnimation";
import { useEffect, useState } from "react";

const HeroSection = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      // If user is logged in, redirect to submit-complaint page
      setIsAuthenticated(true);
      navigate('/submit-complaint');
    } else {
      setIsAuthenticated(false);
    }
    setIsLoading(false);
  }, [navigate]);

  // Handle button clicks for protected routes
  const handleProtectedAction = (route) => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate(route);
    } else {
      setShowAuthModal(true);
    }
  };

  // Don't render anything while checking authentication or if user is authenticated
  if (isLoading || isAuthenticated) {
    return null;
  }
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-dark bg-grid" />
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left content */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                Digital Governance Platform
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight"
            >
              Smart Grievance Redressal for a{" "}
              <span className="text-gradient">Better Tomorrow</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-muted-foreground max-w-lg leading-relaxed"
            >
              Empowering citizens to submit, track, and resolve complaints
              seamlessly with transparency and accountability.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-3"
            >
              <Button
                size="lg"
                onClick={() => handleProtectedAction('/submit-complaint')}
                className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary gap-2"
              >
                Register Complaint
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => handleProtectedAction('/track-complaint')}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/80 gap-2"
              >
                <Search className="w-4 h-4" />
                Track Complaint
              </Button>
              <Link to="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border text-foreground hover:bg-secondary/50"
                >
                  Login
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Right animation */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hidden lg:flex justify-center"
          >
            <HeroAnimation />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
export default HeroSection;
