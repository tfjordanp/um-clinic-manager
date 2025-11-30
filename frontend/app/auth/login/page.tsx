'use client';

import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import { Notification } from '@/components/notification';
import { ClinicFooter } from '@/components/clinic-footer';
import Image from 'next/image';

import { loginUser } from '@/lib/api';
import toast from 'react-hot-toast';
import { AuthContext } from '@/contexts/AuthContext';


const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;


const LoginPage: React.FC = () => {
  const router = useRouter();
  const [notification, setNotification] = useState<string | null>(null);
  const auth = useContext(AuthContext);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });


  const onSubmit = async (values: LoginFormData) => {
    try {
      const authData = await loginUser(values);

      auth.setValue(authData);

      toast.success('Login successful! Redirecting...');
      if (authData.user?.userRole === 'Receptionist'){
        setTimeout(() => router.push('/dashboard/receptionist/'), 1200);
      }
      else{
        setTimeout(() => router.push('/dashboard/doctor/'), 1200);
      }
      
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center relative bg-blue-50">
      {/* Hero / background image */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/medical-hero-premium.jpg"
          alt="Medical background"
          fill
          className="object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/50 to-blue-100 backdrop-blur-md" />
      </div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl p-10 border border-gray-100"
      >
        {notification && <Notification message={notification} onClose={() => setNotification(null)} />}

        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-blue-900 mb-2">Welcome Back</h1>
          <p className="text-gray-600">Sign in to manage your clinic workflow</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="Email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full py-3 text-lg" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </Form>

        <p className="mt-6 text-sm text-center text-gray-600">
          Don’t have an account?{' '}
          <Link href="/auth/register" className="text-blue-600 font-medium hover:underline">
            Register
          </Link>
        </p>

        <ClinicFooter />
      </motion.div>
    </div>
  );
};

export default LoginPage;
