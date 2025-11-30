"use client";

import React, { useContext, useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import toast from "react-hot-toast";
import { fetchPatients, fetchAppointments, Patient, Token } from "@/lib/api";
import { AuthContext } from "@/contexts/AuthContext";

export default function ReceptionistDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);

  const {value: auth} = useContext(AuthContext);

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!auth)  return ;
      try {
        setLoading(true);
        const [patientData, appointmentData] = await Promise.all([
          fetchPatients(auth.token),
          fetchAppointments(auth.token), // If receptionist cannot access /queue, fetch tokens via a new endpoint
        ]);
        setPatients(patientData);
        setAppointments(appointmentData);
      } catch (err: any) {
        toast.error(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-blue-900">Receptionist Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Patients */}
        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle>Total Patients</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{loading ? "..." : patients.length}</p>
            <Link href="/dashboard/receptionist/patients">
              <Button className="mt-2">View All Patients</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Upcoming Appointments */}
        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : appointments.length === 0 ? (
              <p>No upcoming appointments</p>
            ) : (
              <ul className="space-y-1 max-h-40 overflow-auto">
                {appointments.slice(0, 5).map((a) => (
                  <li key={a.id}>
                    <span className="font-medium">{a.patient.firstName} {a.patient.lastName}</span> - {a.status}
                  </li>
                ))}
              </ul>
            )}
            <Link href="/dashboard/receptionist/appointments">
              <Button className="mt-2">View All</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="hover:shadow-lg transition-shadow duration-200">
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
      </div>

      {/* Recent Patients */}
      <Card className="hover:shadow-lg transition-shadow duration-200">
        <CardHeader>
          <CardTitle>Recent Patients</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : patients.length === 0 ? (
            <p>No patients registered yet</p>
          ) : (
            <ul className="space-y-1 max-h-60 overflow-auto">
              {patients.slice(-5).reverse().map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span>{p.firstName} {p.lastName}</span>
                  <span className="text-gray-500 text-sm">{p.dateOfBirth?.split("T")[0]}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
