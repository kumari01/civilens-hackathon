import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AUTH_TOKEN_KEY, clearAuthSession } from "../lib/apiClient";
import { LogOut } from "lucide-react";

const DeptAdminDashboard = () => {
  const initialComplaints = [
    {
      id: "CIV-1045",
      citizen: "Ananya Rao",
      location: "Sector 12, Cityville",
      category: "Water Supply",
      priority: "High",
      status: "Pending",
    },
    {
      id: "CIV-1052",
      citizen: "Rahul Sen",
      location: "Main Street, Cityville",
      category: "Road Maintenance",
      priority: "Medium",
      status: "In Progress",
    },
    {
      id: "CIV-1061",
      citizen: "Maria Thomas",
      location: "Central Park, Cityville",
      category: "Street Lighting",
      priority: "Low",
      status: "Resolved",
    },
    {
      id: "CIV-1074",
      citizen: "Sanjay Mehta",
      location: "Industrial Area, Cityville",
      category: "Waste Management",
      priority: "High",
      status: "Pending",
    },
  ];

  const [complaints, setComplaints] = useState(initialComplaints);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [adminData, setAdminData] = useState(null);

  const navigate = useNavigate();

  const statusOptions = ["All", "Pending", "In Progress", "Resolved"];
  const statusChoices = ["Pending", "In Progress", "Resolved"];
  const priorityClasses = {
    High: "bg-red-100 text-red-700",
    Medium: "bg-yellow-100 text-yellow-700",
    Low: "bg-gray-100 text-gray-700",
  };

  // Check authentication and load admin data on component mount
  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const adminInfo = localStorage.getItem("civilens_admin");

    if (!token || !adminInfo) {
      navigate("/admin-login");
      return;
    }

    try {
      const parsedAdminData = JSON.parse(adminInfo);
      setAdminData(parsedAdminData);
    } catch (error) {
      console.error("Error parsing admin data:", error);
      handleLogout();
    }
  }, [navigate]);

  const handleLogout = () => {
    clearAuthSession();
    localStorage.removeItem("civilens_admin");
    navigate("/admin-login");
  };

  const duplicateCounts = complaints.reduce((acc, complaint) => {
    const key = `${complaint.location}|${complaint.category}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const normalizedComplaints = complaints.map((complaint) => {
    const key = `${complaint.location}|${complaint.category}`;
    const forceHigh = duplicateCounts[key] > 1;
    return {
      ...complaint,
      computedPriority: forceHigh ? "High" : complaint.priority,
    };
  });

  const stats = [
    { label: "Total Cases", value: normalizedComplaints.length },
    {
      label: "Pending",
      value: normalizedComplaints.filter((c) => c.status === "Pending").length,
    },
    {
      label: "In Progress",
      value: normalizedComplaints.filter((c) => c.status === "In Progress").length,
    },
    {
      label: "Resolved",
      value: normalizedComplaints.filter((c) => c.status === "Resolved").length,
    },
  ];

  const filteredComplaints = normalizedComplaints.filter((complaint) => {
    const normalized = searchTerm.trim().toLowerCase();
    const matchesSearch = normalized
      ? `${complaint.id} ${complaint.citizen}`.toLowerCase().includes(normalized)
      : true;
    const matchesStatus =
      statusFilter === "All" ? true : complaint.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (id, nextStatus) => {
    setComplaints((prev) =>
      prev.map((complaint) =>
        complaint.id === id ? { ...complaint, status: nextStatus } : complaint,
      ),
    );
  };

  const resolvedTriggerClasses = (status) =>
    status === "Resolved"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-gray-200";

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Department Admin Dashboard</h1>
            <p className="text-sm text-gray-500">
              {adminData?.department ? `${adminData.department} Department` : "Municipal Department"} •
              Welcome, {adminData?.name || "Admin"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button className="self-start md:self-auto">Export Report</Button>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="rounded-xl border border-slate-100 shadow-md">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-wide text-gray-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-semibold text-gray-900">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-col gap-4 md:flex-row">
          <Input
            placeholder="Search by Case ID or Citizen"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="flex-1 rounded-xl border-gray-200"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full rounded-xl border-gray-200 md:w-64">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card className="rounded-xl border border-slate-100 shadow-md">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm text-gray-700">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Case ID</th>
                    <th className="px-6 py-4 font-medium">Citizen</th>
                    <th className="px-6 py-4 font-medium">Location</th>
                    <th className="px-6 py-4 font-medium">Category</th>
                    <th className="px-6 py-4 font-medium">Priority</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((complaint) => (
                    <tr key={complaint.id} className="border-b border-gray-100">
                      <td className="px-6 py-4 font-semibold text-gray-900">{complaint.id}</td>
                      <td className="px-6 py-4">{complaint.citizen}</td>
                      <td className="px-6 py-4 text-gray-600">{complaint.location}</td>
                      <td className="px-6 py-4">{complaint.category}</td>
                      <td className="px-6 py-4">
                        <Badge className={`${priorityClasses[complaint.computedPriority]} font-medium`}>
                          {complaint.computedPriority}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Select
                          value={complaint.status}
                          onValueChange={(value) => handleStatusChange(complaint.id, value)}
                        >
                          <SelectTrigger
                            className={`w-40 rounded-lg ${resolvedTriggerClasses(complaint.status)}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statusChoices.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                  {filteredComplaints.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                        No complaints match the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DeptAdminDashboard;