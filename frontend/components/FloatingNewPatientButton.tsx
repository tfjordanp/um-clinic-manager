"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import RegisterPatientModal from "./modals/RegisterPatientModal";
import { Button } from "@/components/ui/button";

export default function FloatingNewPatientButton({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Button
          className="rounded-full p-4 shadow-lg flex items-center justify-center"
          onClick={() => setOpen(true)}
          style={{width: '5rem',height: '5rem'}}
        >
          <Plus className="w-10 h-10" />
        </Button>
      </motion.div>

      {/* Register Patient Modal */}
      <RegisterPatientModal
        open={open}
        onOpenChange={setOpen}
        onSuccess={onSuccess}
      />
    </>
  );
}
