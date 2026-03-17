import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { useAuth } from './useAuth';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'enrollment@darshan.ac.in',
      password: 'password123',
    },
  });

  const loginMutation = useMutation({
    mutationFn: (values: LoginFormValues) => login(values.email, values.password),
    onSuccess: (data) => {
      try {
        setServerError(null);
        if (!data || !data.user) {
          setServerError('Unexpected response from server. Please contact support.');
          console.error('Login success but unexpected data shape:', data);
          return;
        }
        const rawRole = data.user.role ?? '';
        const role = String(rawRole).toUpperCase();

        if (role.includes('ADMIN')) {
          navigate('/admin', { replace: true });
        } else if (role.includes('DOCTOR')) {
          navigate('/doctor', { replace: true });
        } else if (role.includes('RECEPTIONIST')) {
          navigate('/receptionist', { replace: true });
        } else if (role.includes('PATIENT')) {
          navigate('/patient', { replace: true });
        } else {
          console.warn('Unknown role from server, routing to /patient:', rawRole);
          navigate('/patient', { replace: true });
        }
      } catch (err) {
        console.error('Error handling login success:', err);
        setServerError('Something went wrong after login. Please try again.');
      }
    },
    onError: (error: unknown) => {
      console.error('Login error:', error);
      setServerError('Login failed. Please check your email or password.');
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    loginMutation.mutate(values);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          Clinic Queue Management
        </h1>
        <p className="text-slate-600 mt-2">Manage your clinic appointments efficiently</p>
      </div>
      <Card className="w-full max-w-md shadow-lg border border-slate-200">
        <CardHeader>
          <CardTitle className="text-xl text-slate-900 text-center">Sign In</CardTitle>
          <CardDescription className="text-slate-600 text-center">
            Sign in with your clinic account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <Input type="email" placeholder="you@example.com" {...register('email')} />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <Input type="password" placeholder="********" {...register('password')} />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>
            {serverError && (
              <p className="text-xs text-destructive">{serverError}</p>
            )}
            <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

