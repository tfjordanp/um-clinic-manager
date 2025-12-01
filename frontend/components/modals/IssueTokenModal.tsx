// components/modals/IssueTokenModal.tsx
"use client";

import React, { useContext, useEffect, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AuthContext } from "@/contexts/AuthContext";
import { fetchPatients, createToken, fetchDoctors } from "@/lib/api";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const TokenSchema = z.object({
  patientId: z.string().min(1, "Select patient"),
  doctorId: z.string().min(1, "Select doctor"),
  paymentStatus: z.enum(["Paid", "Pending", "Waived"]).optional(),
  totalAmount: z.number().optional(),
});

export type TokenFormType = z.infer<typeof TokenSchema>;

export default function IssueTokenModal({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const { value: auth } = useContext(AuthContext);
  const [patients, setPatients] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [doctors, setDoctors] = useState<{ id: string; fullName: string }[]>([]);
  const form = useForm<TokenFormType>({
    resolver: zodResolver(TokenSchema),
    defaultValues: { paymentStatus: "Pending" },
  });

  useEffect(() => {
    if (!open || !auth) return;
    const load = async () => {
      try {
        const p = await fetchPatients(auth.token);
        setPatients(p);
        console.log(p);
      } catch (e) {
        toast.error("Failed to load patients");
      }
      try {
        // fetchDoctors must exist in lib/api
        const d = await fetchDoctors(auth.token);
        setDoctors(d);
        console.log(d);
      } catch (e) {
        // fallback: leave doctors empty (or prompt manual entry)
        console.error(e);
      }
    };
    load();
  }, [open, auth]);

  const handleSubmit = async (values: TokenFormType) => {
    if (!auth) {
      toast.error("Not authenticated");
      return;
    }
    try {
      await createToken(auth.token, { patientId: values.patientId, doctorId: values.doctorId });
      toast.success("Token issued");
      onOpenChange(false);
      form.reset();
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Failed to create token");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Issue Token</DialogTitle>
        </DialogHeader>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
            <div>
              <Label>Patient</Label>
              <Controller
                control={form.control}
                name="patientId"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.firstName} {p.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label>Doctor</Label>
              <Controller
                control={form.control}
                name="doctorId"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.fullName}
                        </SelectItem>
                      ))}
                      {doctors.length === 0 && <SelectItem value="-1">No doctors found</SelectItem>}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Payment Status</Label>
                <Controller
                  control={form.control}
                  name="paymentStatus"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value as any}>
                      <SelectTrigger>
                        <SelectValue placeholder="Payment status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                        <SelectItem value="Waived">Waived</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div>
                <Label>Total Amount (optional)</Label>
                <Input type="number" {...form.register("totalAmount", { valueAsNumber: true })} />
              </div>
            </div>

            <DialogFooter className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Issuing..." : "Issue Token"}
              </Button>
            </DialogFooter>
          </form>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
