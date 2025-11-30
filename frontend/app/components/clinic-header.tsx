import React from 'react';
import Image from 'next/image';

export const ClinicHeader: React.FC = () => {
  return (
    <div className="flex items-center gap-3 mb-6">
      <Image src="/images/logo.png" alt="logo" width={42} height={42} />
      <div>
        <h2 className="text-xl font-bold text-blue-900">PremiumCare Clinic</h2>
        <p className="text-sm text-gray-500 -mt-1">Advanced Healthcare System</p>
      </div>
    </div>
  );
};
