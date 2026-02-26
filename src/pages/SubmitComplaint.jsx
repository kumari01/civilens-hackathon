import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { FileText, MapPin, Upload, ArrowRight, ArrowLeft, X, File, Image, Sparkles, Brain, FileEdit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import apiClient from "@/lib/apiClient";

const categories = [
  "Infrastructure",
  "Water Supply",
  "Electricity",
  "Sanitation",
  "Public Safety",
  "Education",
  "Healthcare",
  "Other",
];

// File validation constants
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'application/pdf': ['.pdf']
};

const SubmitComplaint = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    complaintText: "",
    category: "",
    location: "",
    description: "",
  });

  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [fileErrors, setFileErrors] = useState([]);
  const [mlClassifying, setMlClassifying] = useState(false);
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState("");
  const [showLetterModal, setShowLetterModal] = useState(false);

  const update = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // File validation function
  const validateFile = (file) => {
    const errors = [];

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      errors.push(`File size must be less than 5MB`);
    }

    // Check file type
    if (!ACCEPTED_FILE_TYPES[file.type]) {
      errors.push(`File type ${file.type} is not supported. Only JPG, PNG and PDF files are allowed.`);
    }

    return errors;
  };

  // Handle file selection
  const handleFiles = (selectedFiles) => {
    const validFiles = [];
    const errors = [];

    Array.from(selectedFiles).forEach((file) => {
      const fileErrors = validateFile(file);
      if (fileErrors.length === 0) {
        validFiles.push({
          file,
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
        });
      } else {
        errors.push(`${file.name}: ${fileErrors.join(', ')}`);
      }
    });

    setFiles(prev => [...prev, ...validFiles]);
    setFileErrors(errors);

    // Clear errors after 5 seconds
    if (errors.length > 0) {
      setTimeout(() => setFileErrors([]), 5000);
    }
  };

  // File input change handler
  const handleFileInputChange = (e) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  // Remove file from list
  const removeFile = (fileId) => {
    setFiles(prev => {
      const fileToRemove = prev.find(f => f.id === fileId);
      if (fileToRemove && fileToRemove.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== fileId);
    });
  };

  // Drag handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // ML Classification function
  const handleMLClassify = async () => {
    if (!form.complaintText.trim()) {
      alert('Please enter complaint text first');
      return;
    }

    setMlClassifying(true);
    try {
      const response = await apiClient.post('/ml/classify', {
        text: form.complaintText
      });

      update('category', response.data.category);
    } catch (error) {
      console.error('ML Classification failed:', error);
      alert('Auto-classification failed. Please select category manually.');
    } finally {
      setMlClassifying(false);
    }
  };

  // Generate Letter function
  const handleGenerateLetter = async () => {
    if (!form.complaintText.trim() || !form.location.trim()) {
      alert('Please enter complaint text and location first');
      return;
    }

    setGeneratingLetter(true);
    try {
      const response = await apiClient.post('/ai/generate-letter', {
        complaintText: form.complaintText,
        location: form.location,
        category: form.category
      });

      setGeneratedLetter(response.data.letter);
      setShowLetterModal(true);
    } catch (error) {
      console.error('Letter generation failed:', error);
      alert('Failed to generate letter. Please try again.');
    } finally {
      setGeneratingLetter(false);
    }
  };

  // Use Generated Letter
  const useGeneratedLetter = () => {
    update('description', generatedLetter);
    setShowLetterModal(false);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create FormData for multipart/form-data
      const formData = new FormData();

      // Add form fields following the specified JSON structure
      formData.append('complaintText', form.complaintText);
      formData.append('location', form.location);
      formData.append('description', form.description);
      formData.append('category', form.category);

      // Add file (single file as per spec)
      if (files.length > 0) {
        formData.append('file', files[0].file);
      }

      // Submit complaint
      const response = await apiClient.post('/complaint/submit', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Success - redirect to dashboard with success message
      navigate('/user-dashboard', {
        state: {
          message: `Complaint submitted successfully! Your reference ID: ${response.data.complaintId}`
        }
      });

    } catch (error) {
      console.error('Error submitting complaint:', error);
      alert('Failed to submit complaint. Please try again.');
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
          to="/user-dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            Submit a Complaint
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Provide details about your grievance below.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm"
        >
          <div className="space-y-2">
            <Label className="text-foreground">Complaint Text *</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Brief description of your complaint"
                value={form.complaintText}
                onChange={(e) => update("complaintText", e.target.value)}
                className="pl-10 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-foreground">Category</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleMLClassify}
                disabled={mlClassifying || !form.complaintText.trim()}
                className="gap-2 text-xs"
              >
                <Brain className="w-3 h-3" />
                {mlClassifying ? 'Classifying...' : 'Auto Classify'}
              </Button>
            </div>
            <Select onValueChange={(v) => update("category", v)} value={form.category}>
              <SelectTrigger className="bg-secondary/50 border-border/50 text-foreground">
                <SelectValue placeholder="Select category or use auto-classify" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {categories.map((c) => (
                  <SelectItem key={c} value={c} className="text-foreground">
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Location *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Area, District, State"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
                className="pl-10 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-foreground">Description (Optional)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateLetter}
                disabled={generatingLetter || !form.complaintText.trim() || !form.location.trim()}
                className="gap-2 text-xs"
              >
                <Sparkles className="w-3 h-3" />
                {generatingLetter ? 'Generating...' : 'Generate Formal Letter'}
              </Button>
            </div>
            <Textarea
              placeholder="Describe the issue in detail..."
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={5}
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Attachments (optional)</Label>
            <p className="text-xs text-muted-foreground">
              Upload images (JPG, PNG) or PDF files. Max size: 5MB per file.
            </p>

            {/* File Errors */}
            {fileErrors.length > 0 && (
              <div className="border border-red-200 bg-red-50 rounded-lg p-3">
                {fileErrors.map((error, index) => (
                  <p key={index} className="text-sm text-red-600">{error}</p>
                ))}
              </div>
            )}

            {/* Drag and Drop Area */}
            <div
              className={`flex flex-col items-center justify-center gap-3 p-6 rounded-lg border-2 border-dashed transition-colors cursor-pointer ${
                dragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-border/60 bg-secondary/20 hover:border-border/80'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-8 h-8 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  {dragActive ? 'Drop files here' : 'Drag files here or click to upload'}
                </p>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG and PDF files up to 5MB
                </p>
              </div>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileInputChange}
              className="hidden"
            />

            {/* File Preview List */}
            {files.length > 0 && (
              <div className="space-y-2 mt-4">
                <Label className="text-foreground text-sm">Selected Files ({files.length})</Label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {files.map((fileObj) => (
                    <div key={fileObj.id} className="flex items-center gap-3 p-3 border border-border/50 rounded-lg bg-secondary/30">
                      {/* File Type Icon */}
                      <div className="flex-shrink-0">
                        {fileObj.type.startsWith('image/') ? (
                          fileObj.preview ? (
                            <img
                              src={fileObj.preview}
                              alt={fileObj.name}
                              className="w-10 h-10 object-cover rounded"
                            />
                          ) : (
                            <Image className="w-10 h-10 text-muted-foreground" />
                          )
                        ) : (
                          <File className="w-10 h-10 text-muted-foreground" />
                        )}
                      </div>

                      {/* File Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {fileObj.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(fileObj.size)}
                        </p>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(fileObj.id);
                        }}
                        className="flex-shrink-0 text-muted-foreground hover:text-red-500 transition-colors"
                        aria-label="Remove file"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading || !form.complaintText || !form.location}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 glow-primary gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                Submit Complaint <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>
      </motion.div>

      {/* Generated Letter Modal */}
      {showLetterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl rounded-xl border border-border/50 bg-card/95 p-6 backdrop-blur-sm"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                <FileEdit className="w-5 h-5" />
                Generated Formal Letter
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowLetterModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div className="rounded-lg border border-border/50 bg-secondary/30 p-4">
                <Textarea
                  value={generatedLetter}
                  onChange={(e) => setGeneratedLetter(e.target.value)}
                  rows={12}
                  className="w-full resize-none bg-transparent border-0 focus:ring-0 text-foreground"
                  placeholder="Generated letter will appear here..."
                />
              </div>

              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowLetterModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={useGeneratedLetter}
                  className="gap-2"
                >
                  <FileEdit className="w-4 h-4" />
                  Use This Letter
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
export default SubmitComplaint;
