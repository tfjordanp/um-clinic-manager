'use client';

import React from 'react';
import Image from 'next/image';
import { ClinicHeader } from '@/app/components/clinic-header';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100">
      {/* Hero Background Image */}
      <Image
        src="/images/medical-hero-premium.jpg"
        alt="Clinic Hero"
        fill
        className="object-cover absolute inset-0 -z-10 opacity-30"
      />
      {/* Gradient Overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-white/70 via-white/40 to-blue-200/50 backdrop-blur-xl" />
      
      <div className="relative z-10 flex flex-col items-center justify-center pt-20 pb-10 px-6">
        <ClinicHeader />
        <div className="w-full max-w-xl mt-8">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;
