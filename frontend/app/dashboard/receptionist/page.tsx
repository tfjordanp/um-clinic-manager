"use client";
import React, { useContext, useEffect, useState } from "react";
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

export default function ReceptionistDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { value: auth } = useContext(AuthContext);

  // ----------------------------------------
  // LOAD DASHBOARD
  // ----------------------------------------
  useEffect(() => {
    const loadDashboard = async () => {
      if (!auth) return;
      try {
        setLoading(true);
        const [patientData, appointmentData] = await Promise.all([
          fetchPatients(auth.token),
          fetchAppointments(auth.token),
        ]);
        setPatients(patientData);
        setAppointments(appointmentData);
      } catch (err: any) {
        toast.error(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [auth]);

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
    const day = token._id.slice(0, 10);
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
    <div className="p-6 space-y-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold text-blue-900"
      >
        Receptionist Dashboard
      </motion.h1>

      {/* TOP STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card>
            <CardHeader>
              <CardTitle>Total Patients</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">
                {loading ? "..." : patients.length}
              </p>
              <Link href="/dashboard/receptionist/patients">
                <Button className="mt-2 w-full">View All</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card>
            <CardHeader>
              <CardTitle>Total Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">
                {loading ? "..." : appointments.length}
              </p>
              <Link href="/dashboard/receptionist/appointments">
                <Button className="mt-2 w-full">View All</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/dashboard/receptionist/new-patient">
                <Button className="w-full">Register New Patient</Button>
              </Link>
              <Link href="/dashboard/receptionist/new-token">
                <Button className="w-full">Issue Token</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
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
    </div>
  );
}
