import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  CheckCircle2,
  Clock3,
  AlertCircle,
  UserRound,
  MapPin,
  X,
  Edit3,
  Search,
  MapPinIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/apiClient";

const stats = [
  { label: "Total", value: "4", helper: "Complaints", icon: FileText },
  { label: "Resolved", value: "1", helper: "Closed", icon: CheckCircle2 },
  { label: "In Progress", value: "1", helper: "Active", icon: Clock3 },
  { label: "Pending", value: "2", helper: "Awaiting", icon: AlertCircle },
];

const complaints = [
  {
    id: "CIV-001",
    title: "Streetlight not working near MG Road",
    department: "Electricity Board",
    category: "Electricity",
    status: "Resolved",
    date: "2026-02-15",
  },
  {
    id: "CIV-002",
    title: "Pothole on Highway 7 causing accidents",
    department: "Municipal Corporation",
    category: "Infrastructure",
    status: "In Progress",
    date: "2026-02-17",
  },
  {
    id: "CIV-003",
    title: "Noise complaint from construction site",
    department: "Police",
    category: "Public Safety",
    status: "Pending",
    date: "2026-02-18",
  },
  {
    id: "CIV-004",
    title: "Garbage not collected in Sector 12",
    department: "Municipal Corporation",
    category: "Sanitation",
    status: "Pending",
    date: "2026-02-19",
  },
];

const statusStyles = {
  Resolved: "bg-emerald-50 text-emerald-600 border border-emerald-100",
  "In Progress": "bg-amber-50 text-amber-600 border border-amber-100",
  Pending: "bg-slate-100 text-slate-500 border border-slate-200",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
      statusStyles[status] || "bg-slate-100 text-slate-600"
    }`}
  >
    {status}
  </span>
);

const UserDashboard = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showProfileHint, setShowProfileHint] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
  });
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState([
    { label: "Total", value: "0", helper: "Complaints", icon: FileText },
    { label: "Resolved", value: "0", helper: "Closed", icon: CheckCircle2 },
    { label: "In Progress", value: "0", helper: "Active", icon: Clock3 },
    { label: "Pending", value: "0", helper: "Awaiting", icon: AlertCircle },
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dateSort, setDateSort] = useState("Newest");
  const [trackComplaintId, setTrackComplaintId] = useState("");
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [trackedComplaint, setTrackedComplaint] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUserProfile();
    fetchUserComplaints();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const { data } = await apiClient.get("/auth/profile");
      setProfileData({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        location: data.location || "",
      });
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    }
  };

  const fetchUserComplaints = async () => {
    try {
      // This would be the actual API call when backend is ready
      // const { data } = await apiClient.get("/complaints/my-complaints");
      // For now using mock data
      const mockComplaints = [
        {
          id: "CIV-001",
          title: "Streetlight not working near MG Road",
          department: "Electricity Board",
          status: "Resolved",
          date: "2026-02-15",
        },
        {
          id: "CIV-002",
          title: "Pothole on Highway 7 causing accidents",
          department: "Municipal Corporation",
          status: "In Progress",
          date: "2026-02-17",
        },
      ];
      setComplaints(mockComplaints);

      // Calculate stats
      const total = mockComplaints.length;
      const resolved = mockComplaints.filter(c => c.status === "Resolved").length;
      const inProgress = mockComplaints.filter(c => c.status === "In Progress").length;
      const pending = mockComplaints.filter(c => c.status === "Pending").length;

      setStats([
        { label: "Total", value: total.toString(), helper: "Complaints", icon: FileText },
        { label: "Resolved", value: resolved.toString(), helper: "Closed", icon: CheckCircle2 },
        { label: "In Progress", value: inProgress.toString(), helper: "Active", icon: Clock3 },
        { label: "Pending", value: pending.toString(), helper: "Awaiting", icon: AlertCircle },
      ]);
    } catch (error) {
      console.error("Failed to fetch complaints:", error);
    }
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    try {
      await apiClient.put("/auth/profile", profileData);
      setIsProfileOpen(false);
      // Optionally show success message
    } catch (error) {
      console.error("Failed to update profile:", error);
      // Handle error
    }
  };

  const handleTrackComplaint = async () => {
    if (!trackComplaintId.trim()) return;

    setLoading(true);
    try {
      // This would be the actual API call when backend is ready
      // const { data } = await apiClient.get(`/complaints/${trackComplaintId}`);

      // Mock response for now
      const mockComplaint = {
        id: trackComplaintId,
        title: "Sample Complaint",
        department: "Municipal Corporation",
        status: "In Progress",
        date: "2026-02-20",
        remarks: "Under review by department"
      };

      setTrackedComplaint(mockComplaint);
    } catch (error) {
      console.error("Failed to track complaint:", error);
      setTrackedComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort complaints
  const filteredComplaints = complaints
    .filter(complaint => {
      // Search filter
      const matchesSearch = complaint.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        complaint.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        complaint.department.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === "All" || complaint.status === statusFilter;

      // Category filter
      const matchesCategory = categoryFilter === "All" || complaint.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    })
    .sort((a, b) => {
      if (dateSort === "Newest") {
        return new Date(b.date) - new Date(a.date);
      } else {
        return new Date(a.date) - new Date(b.date);
      }
    });

  return (
    <div className="min-h-screen bg-[#f5f8ff] px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-col gap-6 rounded-3xl bg-white p-6 shadow-[0_20px_80px_rgba(15,23,42,0.08)] border border-slate-100 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-slate-500">Track the status of your complaints</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold text-slate-900">My Dashboard</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                <MapPin className="h-3.5 w-3.5" /> {profileData.location || "Not specified"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowTrackModal(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700"
            >
              <Search className="w-4 h-4" />
              Track Complaint
            </button>
            <Link
              to="/submit-complaint"
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90"
            >
              Submit Complaint
            </Link>
            <button
              onMouseEnter={() => setShowProfileHint(true)}
              onMouseLeave={() => setShowProfileHint(false)}
              onDoubleClick={() => setIsProfileOpen(true)}
              className="relative hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/50"
              aria-label="Update profile"
            >
              {showProfileHint && (
                <span className="pointer-events-none absolute -top-9 rounded-full bg-slate-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Double-click to update
                </span>
              )}
              <UserRound className="h-6 w-6" />
            </button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white px-5 py-6 text-slate-800 shadow-[0_16px_60px_rgba(15,23,42,0.06)]"
            >
              <div className="h-11 w-11 rounded-2xl bg-slate-50 text-primary flex items-center justify-center">
                <stat.icon className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-semibold text-slate-900">{stat.value}</span>
                  <span className="text-xs text-slate-400">{stat.helper}</span>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.05)]">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-slate-900">My Complaints</h2>
              <p className="text-sm text-slate-500">{filteredComplaints.length} of {complaints.length} complaints</p>
            </div>

            {/* Search and Filter Controls */}
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search complaints..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              {/* Filter Options */}
              <div className="flex flex-wrap gap-4">
                {/* Status Filter */}
                <div className="flex-1 min-w-32">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                {/* Category Filter */}
                <div className="flex-1 min-w-32">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  >
                    <option value="All">All Categories</option>
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Water Supply">Water Supply</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Sanitation">Sanitation</option>
                    <option value="Public Safety">Public Safety</option>
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Date Sort */}
                <div className="flex-1 min-w-32">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Sort by Date
                  </label>
                  <select
                    value={dateSort}
                    onChange={(e) => setDateSort(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  >
                    <option value="Newest">Newest First</option>
                    <option value="Oldest">Oldest First</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            {filteredComplaints.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500">
                  {searchQuery || statusFilter !== "All" || categoryFilter !== "All"
                    ? "No complaints match your filters."
                    : "No complaints found."}
                </p>
                <Link
                  to="/submit-complaint"
                  className="inline-block mt-4 text-primary hover:underline font-medium"
                >
                  Submit your first complaint
                </Link>
              </div>
            ) : (
              <table className="w-full min-w-[640px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">ID</th>
                    <th className="px-6 py-3 font-semibold">Complaint Text (Preview)</th>
                    <th className="px-6 py-3 font-semibold">Category</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold">Date</th>
                    <th className="px-6 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-slate-600">
                  {filteredComplaints.map((complaint) => (
                    <tr key={complaint.id} className="border-t border-slate-100 bg-white hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-mono text-primary">
                        <Link to={`/track-complaint?id=${complaint.id}`} className="hover:underline">
                          {complaint.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-900 max-w-xs">
                        <p className="truncate">{complaint.title}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{complaint.category || complaint.department}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td className="px-6 py-4 text-slate-500">{complaint.date}</td>
                      <td className="px-6 py-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setTrackComplaintId(complaint.id);
                            setShowTrackModal(true);
                          }}
                          className="text-xs"
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      {isProfileOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="relative w-full max-w-xl rounded-[28px] bg-white p-8 shadow-2xl">
            <button
              onClick={() => setIsProfileOpen(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-600"
              aria-label="Close profile panel"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mb-6 space-y-1">
              <h3 className="text-2xl font-semibold text-slate-900">Update Profile</h3>
              <p className="text-sm text-slate-500">Refresh your contact information so departments can reach you faster.</p>
            </div>
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <label className="text-sm font-medium text-slate-700">
                Full Name
                <input
                  name="name"
                  value={profileData.name}
                  onChange={handleProfileChange}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Email
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleProfileChange}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Phone
                <input
                  name="phone"
                  value={profileData.phone}
                  onChange={handleProfileChange}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="+91 9xxxx xxxxx"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Preferred Location
                <input
                  name="location"
                  value={profileData.location}
                  onChange={handleProfileChange}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(false)}
                  className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-500/30 hover:bg-slate-800"
                >
                  <Edit3 className="h-4 w-4" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTrackModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-[28px] bg-white p-8 shadow-2xl">
            <button
              onClick={() => {
                setShowTrackModal(false);
                setTrackComplaintId("");
                setTrackedComplaint(null);
              }}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-600"
              aria-label="Close track panel"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mb-6 space-y-1">
              <h3 className="text-2xl font-semibold text-slate-900">Track Complaint</h3>
              <p className="text-sm text-slate-500">Enter your complaint ID to track its status.</p>
            </div>

            {!trackedComplaint ? (
              <div className="space-y-4">
                <label className="text-sm font-medium text-slate-700">
                  Complaint ID
                  <input
                    value={trackComplaintId}
                    onChange={(e) => setTrackComplaintId(e.target.value)}
                    placeholder="e.g., CIV-001"
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <button
                  onClick={handleTrackComplaint}
                  disabled={loading || !trackComplaintId.trim()}
                  className="w-full rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-50"
                >
                  {loading ? "Tracking..." : "Track Complaint"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">Complaint ID</span>
                    <span className="font-mono text-primary font-semibold">{trackedComplaint.id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">Status</span>
                    <StatusBadge status={trackedComplaint.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">Department</span>
                    <span className="text-sm text-slate-900">{trackedComplaint.department}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">Date</span>
                    <span className="text-sm text-slate-900">{trackedComplaint.date}</span>
                  </div>
                  {trackedComplaint.remarks && (
                    <div>
                      <span className="text-sm font-medium text-slate-500 block mb-1">Remarks</span>
                      <p className="text-sm text-slate-700">{trackedComplaint.remarks}</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setTrackedComplaint(null);
                    setTrackComplaintId("");
                  }}
                  className="w-full rounded-2xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Track Another Complaint
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
