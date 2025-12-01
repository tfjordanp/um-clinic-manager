"use client";

import React, { useState, useContext } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AuthContext } from "@/contexts/AuthContext";
import { createPrescription } from "@/lib/api";
import * as z from "zod";

interface Props {
  open: boolean;
  tokenId: string; // The token/appointment this prescription is for
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const prescriptionSchema = z.object({
  prescriptionDetails: z.string().min(1, "Prescription details cannot be empty"),
});

type FormValues = z.infer<typeof prescriptionSchema>;

export default function IssuePrescriptionModal({
  open,
  tokenId,
  onOpenChange,
  onSuccess,
}: Props) {
  const { value: auth } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(prescriptionSchema),
  });

  const onSubmit = async (data: FormValues) => {
    if (!auth) return;
    try {
      setLoading(true);
      await createPrescription(auth.token, {
        tokenId,
        prescriptionDetails: data.prescriptionDetails,
      });
      toast.success("Prescription issued successfully");
      reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      toast.error(err.message || "Failed to issue prescription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative"
          >
            <h2 className="text-xl font-semibold mb-4">Issue Prescription</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block mb-1 font-medium">Prescription Details</label>
                <Textarea
                  {...register("prescriptionDetails")}
                  rows={5}
                  placeholder="Enter prescription details..."
                />
                {errors.prescriptionDetails && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.prescriptionDetails.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Issuing..." : "Issue Prescription"}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
