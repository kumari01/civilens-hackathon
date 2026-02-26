import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  File,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import apiClient from "@/lib/apiClient";
const dummyResult = {
  id: "GR-2026-0847",
  title: "Road damage near Sector 12",
  category: "Infrastructure",
  status: "In Progress",
  submittedOn: "2026-02-18",
  updatedOn: "2026-02-21",
  timeline: [
    { date: "Feb 18", label: "Complaint Submitted", done: true },
    { date: "Feb 19", label: "Assigned to PWD Department", done: true },
    { date: "Feb 21", label: "Field Officer Inspected", done: true },
    { date: "Pending", label: "Resolution & Closure", done: false },
  ],
};
const TrackComplaint = () => {
  const [trackId, setTrackId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackId.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await apiClient.get(`/complaint/track/${trackId}`);
      setResult(response.data);
    } catch (err) {
      console.error('Failed to track complaint:', err);
      setError('Complaint not found or invalid ID');
      // Fallback to dummy data for demo
      if (trackId.trim()) {
        setResult(dummyResult);
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-dark bg-grid px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            Track Your Complaint
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Enter your grievance reference ID to view its status.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="e.g. GR-2026-0847"
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              className="pl-10 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Tracking...
              </>
            ) : (
              'Track'
            )}
          </Button>
        </form>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-lg border border-red-200 bg-red-50 text-red-700 mb-6"
          >
            {error}
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm space-y-6"
          >
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <p className="text-xs text-muted-foreground font-mono">
                  {result.id}
                </p>
                <h2 className="text-lg font-semibold text-foreground mt-1">
                  {result.title || result.complaintText}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {result.category}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  <strong>Location:</strong> {result.location}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  <strong>Department:</strong> {result.department || 'Municipal Corporation'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/15 text-primary border border-primary/20">
                <Loader2 className="w-3 h-3 animate-spin" />
                {result.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Submitted</span>
                <p className="text-foreground font-medium">
                  {result.submittedOn || result.date}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Last Updated</span>
                <p className="text-foreground font-medium">
                  {result.updatedOn || result.date}
                </p>
              </div>
            </div>

            {/* Attached File Section */}
            {result.attachedFile && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">
                  Attached File
                </h3>
                <div className="flex items-center gap-3 p-3 border border-border/50 rounded-lg bg-secondary/30">
                  <File className="w-8 h-8 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {result.attachedFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {result.attachedFile.type} • {result.attachedFile.size}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => window.open(result.attachedFile.url, '_blank')}
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </Button>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-foreground mb-4">
                Timeline
              </h3>
              <div className="space-y-4">
                {result.timeline.map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      {item.done ? (
                        <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                      )}
                      {i < result.timeline.length - 1 && (
                        <div
                          className={`w-px flex-1 mt-1 ${item.done ? "bg-accent/40" : "bg-border/40"}`}
                        />
                      )}
                    </div>
                    <div className="pb-4">
                      <p
                        className={`text-sm font-medium ${item.done ? "text-foreground" : "text-muted-foreground"}`}
                      >
                        {item.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.date}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
export default TrackComplaint;
