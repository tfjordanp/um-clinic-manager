"use client";
import React, { useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";
import { AuthContext } from "@/contexts/AuthContext";
import {
  fetchPatients,
  fetchAppointments,
  Patient,
  Token,
} from "@/lib/api";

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

import { ReceptionistSidebar } from "@/components/ReceptionistSidebar";
import TopNav from "@/components/TopNav";
import RegisterPatientModal from "@/components/modals/RegisterPatientModal";
import IssueTokenModal from "@/components/modals/IssueTokenModal";
import FloatingNewPatientButton from "@/components/FloatingNewPatientButton";


export default function ReceptionistDashboard() {
  const { value: auth } = useContext(AuthContext);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Token[]>([]);
  const [loading, setLoading] = useState(false);
  const [search , setSearch ] = useState('');

  const [openRegister, setOpenRegister] = useState(false);
  const [openToken, setOpenToken] = useState(false);

  const loadData = useCallback(async () => {
    if (!auth) return;
    try {
      setLoading(true);
      const [p, a] = await Promise.all([fetchPatients(auth.token), fetchAppointments(auth.token)]);
      setPatients(p);
      setAppointments(a);
      console.log('appointments',a);
    } catch (err: any) {
      toast.error(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [auth,openToken,openRegister]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ----------------------------------------
  // SEARCH FILTER
  // ----------------------------------------
  const filteredAppointments = appointments.filter((a) => {
    if (!a.patientRef) return false;
    const fullName =
      `${a.patientRef.firstName} ${a.patientRef.lastName}`.toLowerCase();
    return fullName.includes(search.toLowerCase());
  });

  // ----------------------------------------
  // CHART DATA
  // ----------------------------------------
  const appointmentsPerDay = appointments.reduce((map: any, token) => {
    const day = token.doctorRef.fullName.replace(/ \w*$/g,'');
    map[day] = (map[day] || 0) + 1;
    return map;
  }, {});

  const lineData = Object.keys(appointmentsPerDay).map((day) => ({
    day,
    count: appointmentsPerDay[day],
  }));
  console.log(lineData);

  const paymentStats = [
    {
      name: "Paid",
      value: appointments.filter((a) => a.paymentStatus === "Paid").length,
    },
    {
      name: "Pending",
      value: appointments.filter((a) => a.paymentStatus === "Pending").length,
    },
  ];

  const COLORS = ["#0ea5e9", "#facc15"];

  // ----------------------------------------
  // RENDER
  // ----------------------------------------
  return (
    <div className="flex h-screen bg-gray-50">
      <ReceptionistSidebar />

      <div className="flex-1 flex flex-col">
        <TopNav />

        <main className="p-6 overflow-auto flex-1">
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-blue-800">Receptionist Dashboard</h1>

              <div className="flex gap-3">
                <Button onClick={() => setOpenRegister(true)}>Register Patient</Button>
                <Button onClick={() => setOpenToken(true)}>Issue Token</Button>
              </div>
            </div>

            {/* Quick widgets (kept compact) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-white rounded-lg shadow">
                <div className="text-sm text-gray-500">Patients</div>
                <div className="text-2xl font-semibold">{loading ? "..." : patients.length}</div>
              </div>

              <div className="p-4 bg-white rounded-lg shadow">
                <div className="text-sm text-gray-500">Appointments</div>
                <div className="text-2xl font-semibold">{loading ? "..." : appointments.length}</div>
              </div>

              <div className="p-4 bg-white rounded-lg shadow">
                <div className="text-sm text-gray-500">Pending Billing</div>
                <div className="text-2xl font-semibold">
                  {loading ? "..." : appointments.filter((t) => t.paymentStatus === "Pending").length}
                </div>
              </div>
            </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LINE CHART */}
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
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* PIE CHART */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentStats}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={80}
                >
                  {paymentStats.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* AREA CHART */}
        <Card>
          <CardHeader>
            <CardTitle>Appointments Area Trend</CardTitle>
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
                <Area
                  type="monotone"
                  dataKey="count"
                  fill="url(#colorArea)"
                  stroke="#0ea5e9"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* SEARCH SECTION */}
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
                <li key={a._id} className="flex justify-between border-b pb-1">
                  <span>
                    {a.patientRef.firstName} {a.patientRef.lastName}
                  </span>
                  <span className="text-sm text-gray-500">{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
      </motion.div>
        </main>
      </div>

      <RegisterPatientModal open={openRegister} onOpenChange={setOpenRegister} onSuccess={loadData} />
      <IssueTokenModal open={openToken} onOpenChange={setOpenToken} onSuccess={loadData} />

      {/* Floating quick action */}
      <FloatingNewPatientButton onSuccess={loadData} />
    </div>
  );
}
