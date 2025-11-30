import React from 'react';

export const ClinicFooter: React.FC = () => {
  return (
    <footer className="w-full text-center text-sm text-blue-800 mt-10 pb-4">
      © {new Date().getFullYear()} PremiumCare Clinic — All rights reserved.
    </footer>
  );
};
