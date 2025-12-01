// components/ReceptionistSidebar.tsx
"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Home, Users, Calendar, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReceptionistSidebar({ className = "" }: { className?: string }) {
  return (
    <motion.aside
      initial={{ x: -24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.28 }}
      className={cn("w-64 bg-white border-r p-6 flex flex-col gap-6", className)}
    >
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
          PC
        </div>
        <div>
          <div className="font-bold text-lg">PremiumCare</div>
          <div className="text-sm text-gray-500">Reception</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        <SidebarLink href="/dashboard/receptionist" icon={<Home size={16} />}>
          Dashboard
        </SidebarLink>

        <SidebarLink
          href="/dashboard/receptionist/patients"
          icon={<Users size={16} />}
        >
          Patients
        </SidebarLink>

        <SidebarLink
          href="/dashboard/receptionist/appointments"
          icon={<Calendar size={16} />}
        >
          Appointments
        </SidebarLink>

        <SidebarLink
          href="/dashboard/receptionist/new-patient"
          icon={<PlusCircle size={16} />}
        >
          Register Patient
        </SidebarLink>
      </nav>

      <div className="text-xs text-gray-400">v1.0 · Clinic UI</div>
    </motion.aside>
  );
}

function SidebarLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-blue-50 transition-colors text-gray-700"
    >
      <span>{icon}</span>
      <span className="font-medium">{children}</span>
    </Link>
  );
}
