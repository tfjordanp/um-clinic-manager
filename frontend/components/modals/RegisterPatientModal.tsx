// components/modals/RegisterPatientModal.tsx
"use client";

import React, { useContext } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AuthContext } from "@/contexts/AuthContext";
import { createPatient } from "@/lib/api";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const PatientSchema = z.object({
  firstName: z.string().min(2, "First name required"),
  lastName: z.string().min(2, "Last name required"),
  contactNumber: z.string().min(8, "Enter valid phone").optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
});

export type PatientFormType = z.infer<typeof PatientSchema>;

export default function RegisterPatientModal({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const { value: auth } = useContext(AuthContext);

  const form = useForm<PatientFormType>({
    resolver: zodResolver(PatientSchema),
  });

  const handleSubmit = async (values: PatientFormType) => {
    if (!auth) {
      toast.error("Not authenticated");
      return;
    }
    try {
      await createPatient(auth.token, values);
      toast.success("Patient registered");
      form.reset();
      onOpenChange(false);
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Failed to register patient");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Register New Patient</DialogTitle>
        </DialogHeader>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>First name</Label>
                <Input {...form.register("firstName")} />
                {form.formState.errors.firstName && (
                  <p className="text-xs text-red-600">{String(form.formState.errors.firstName.message)}</p>
                )}
              </div>

              <div>
                <Label>Last name</Label>
                <Input {...form.register("lastName")} />
                {form.formState.errors.lastName && (
                  <p className="text-xs text-red-600">{String(form.formState.errors.lastName.message)}</p>
                )}
              </div>
            </div>

            <div>
              <Label>Contact Number</Label>
              <Input {...form.register("contactNumber")} />
            </div>

            <div>
              <Label>Date of Birth</Label>
              <Input type="date" {...form.register("dateOfBirth")} />
            </div>

            <div>
              <Label>Address</Label>
              <Input {...form.register("address")} />
            </div>
          </div>
        </motion.div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={form.handleSubmit(handleSubmit)} disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : "Register"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
