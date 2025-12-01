"use client";

import React, { useCallback, useContext, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";
import { AuthContext } from "@/contexts/AuthContext";
import { fetchAppointmentsQueue, Token } from "@/lib/api";

// Charts
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

// Components
import { DoctorSidebar } from "@/components/DoctorSidebar";
import DoctorTopNav from "@/components/DoctorTopNav";
import IssuePrescriptionModal from "@/components/modals/IssuePrescriptionModal";

export default function DoctorDashboard() {
  const { value: auth } = useContext(AuthContext);
  const [appointments, setAppointments] = useState<Token[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [openPrescription, setOpenPrescription] = useState(false);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);

  // Load appointments only for current doctor
  const loadData = useCallback(async () => {
    if (!auth) return;
    try {
      setLoading(true);
      const allAppointments = await fetchAppointmentsQueue(auth.token);
      setAppointments(allAppointments);
      console.log(allAppointments);
    } catch (err: any) {
      toast.error(err.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filtered appointments by search
  const filteredAppointments = appointments.filter((a) => {
    if (!a.patientRef) return false;
    const fullName = `${a.patientRef.firstName} ${a.patientRef.lastName}`.toLowerCase();
    return fullName.includes(search.toLowerCase());
  });

  // Chart Data
  const appointmentsPerDay = appointments.reduce((map: any, token) => {
    const day = token.patientRef.firstName[0]; // Using token ID as date reference
    map[day] = (map[day] || 0) + 1;
    return map;
  }, {});

  const lineData = Object.keys(appointmentsPerDay).map((day) => ({
    day,
    count: appointmentsPerDay[day],
  }));

  const paymentStats = [
    {
      name: "Paid",
      value: appointments.filter((a) => a.status === "Completed").length,
    },
    {
      name: "Pending",
      value: appointments.filter((a) => a.status !== "Completed").length,
    },
  ];

  const COLORS = ["#0ea5e9", "#facc15"];

  // Prescription modal handler
  const handleIssuePrescription = (tokenId: string) => {
    setSelectedTokenId(tokenId);
    setOpenPrescription(true);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <DoctorSidebar />

      <div className="flex-1 flex flex-col">
        <DoctorTopNav />

        <main className="p-6 overflow-auto flex-1">
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-blue-800">Doctor Dashboard</h1>
            </div>

            {/* Quick widgets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-white rounded-lg shadow">
                <div className="text-sm text-gray-500">Total Appointments</div>
                <div className="text-2xl font-semibold">{loading ? "..." : appointments.length}</div>
              </div>

              <div className="p-4 bg-white rounded-lg shadow">
                <div className="text-sm text-gray-500">Pending Billing</div>
                <div className="text-2xl font-semibold">
                  {loading ? "..." : appointments.filter((t) => t.paymentStatus === "Pending").length}
                </div>
              </div>

              <div className="p-4 bg-white rounded-lg shadow">
                <div className="text-sm text-gray-500">Patients Served</div>
                <div className="text-2xl font-semibold">
                  {loading ? "..." : new Set(appointments.map((t) => t.patientRef.id)).size}
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle>Appointments / Day</CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/*<Card>
                <CardHeader>
                  <CardTitle>Payment Status Distribution</CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={paymentStats} dataKey="value" nameKey="name" outerRadius={80}>
                        {paymentStats.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>*/}

              <Card>
                <CardHeader>
                  <CardTitle>Appointments Trend</CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={lineData}>
                      <defs>
                        <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" />
                      <YAxis />
                      <CartesianGrid strokeDasharray="3 3" />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" fill="url(#colorArea)" stroke="#0ea5e9" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Search Appointments */}
            <Card>
              <CardHeader>
                <CardTitle>Search Appointments</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Search by patient name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="mb-4"
                />

                {loading ? (
                  <p>Loading...</p>
                ) : filteredAppointments.length === 0 ? (
                  <p>No results found</p>
                ) : (
                  <ul className="space-y-2 max-h-60 overflow-auto">
                    {filteredAppointments.map((a) => (
                      <li
                        key={a._id}
                        className="flex justify-between border-b pb-1 items-center"
                      >
                        <span>
                          {a.patientRef.firstName} {a.patientRef.lastName}
                        </span>
                        <div className="flex gap-2">
                          <span className="text-sm text-gray-500">{a.status}</span>
                          <button
                            onClick={() => handleIssuePrescription(a._id)}
                            className="text-xs px-2 py-1 bg-blue-600 text-white rounded"
                          >
                            Issue Prescription
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>

      {selectedTokenId && (
        <IssuePrescriptionModal
          open={openPrescription}
          tokenId={selectedTokenId}
          onOpenChange={setOpenPrescription}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}
