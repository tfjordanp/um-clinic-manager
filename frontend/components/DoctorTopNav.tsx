// components/DoctorTopNav.tsx
"use client";

import React, { useContext } from "react";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AuthContext } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { logoutUser } from "@/lib/api";

export default function DoctorTopNav() {
  const { value: auth, setValue: setAuth } = useContext(AuthContext);
  const router = useRouter();

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await logoutUser(auth.token);
      setAuth(undefined);
      toast.success("Logged out");
      router.push("/auth/login");
    } catch (e) {
      toast.error("Failed to logout");
    }
  };

  return (
    <header className="flex items-center justify-between bg-white border-b px-6 py-3">
      <div className="text-lg font-semibold">Doctor Dashboard</div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:block text-sm text-gray-600">
          Welcome{auth?.user?.fullName ? `, ${auth.user.fullName}` : ""}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3">
              <Avatar>
                <span className="bg-green-600 text-white h-8 w-8 inline-flex items-center justify-center rounded-full">
                  {auth?.user?.fullName ? auth.user.fullName[0] : "D"}
                </span>
              </Avatar>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push("/profile")}>Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>Settings</DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
