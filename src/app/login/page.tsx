'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Trophy, Eye, EyeOff, ArrowRight, Shield, Sparkles } from 'lucide-react';
import { authService } from '@/services/auth';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      setError('');
      
      const result = await authService.login(data);
      if (result.success) {
        router.push('/dashboard');
      } else {
        setError(result.error || 'Error al iniciar sesión');
      }
    } catch (error: unknown) {
      console.error('Error de login:', error);
      setError('Error de conexión con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Panel Izquierdo - Imagen/Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        {/* Patrón geométrico de fondo */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 400 400" fill="none">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Contenido del panel izquierdo */}
        <div className="relative z-10 flex flex-col justify-center px-12 py-20">
          <div className="max-w-md">
            <div className="flex items-center space-x-3 mb-8">
              <div className="p-3 bg-white/10 rounded-xl backdrop-blur">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white">SportManager</h1>
            </div>
            
            <h2 className="text-4xl font-bold text-white mb-6 leading-tight">
              Gestiona tus torneos deportivos con
              <span className="text-blue-400"> elegancia</span>
            </h2>
            
            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
              Plataforma profesional para la administración completa de competiciones deportivas, 
              equipos y estadísticas en tiempo real.
            </p>

            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-slate-300">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>Sistema de gestión integral</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-300">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>Estadísticas en tiempo real</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-300">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span>Acceso administrativo seguro</span>
              </div>
            </div>
          </div>
        </div>

        {/* Elemento decorativo flotante */}
        <div className="absolute bottom-10 right-10 opacity-20">
          <Sparkles className="h-24 w-24 text-white animate-pulse" />
        </div>
      </div>

      {/* Panel Derecho - Formulario */}
      <div className="flex-1 flex items-center justify-center px-8 py-12 lg:px-12">
        <div className="w-full max-w-md">
          {/* Header del formulario */}
          <div className="text-center mb-8">
            <div className="lg:hidden flex items-center justify-center space-x-2 mb-6">
              <Trophy className="h-8 w-8 text-slate-700" />
              <h1 className="text-2xl font-bold text-slate-900">SportManager</h1>
            </div>
            
            <h2 className="text-3xl font-bold text-slate-900 mb-2">
              Bienvenido de vuelta
            </h2>
            <p className="text-slate-600">
              Ingresa a tu panel de administración
            </p>
          </div>

          {/* Formulario */}
          <div className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-400 rounded-r-lg">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  placeholder="admin@sportmanager.com"
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200 text-slate-900 placeholder-slate-400"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Tu contraseña segura"
                    className="w-full px-4 py-3 pr-12 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200 text-slate-900 placeholder-slate-400"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold text-base transition-all duration-200 hover:shadow-lg hover:shadow-slate-900/25 group"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <span>Ingresando...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>Iniciar Sesión</span>
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </div>
                )}
              </Button>
            </form>

            {/* Credenciales de prueba */}
            <div className="mt-8 p-5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center space-x-2 mb-3">
                <Shield className="h-4 w-4 text-slate-600" />
                <h4 className="text-sm font-semibold text-slate-700">Acceso de Administrador</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Email:</span>
                  <code className="bg-white px-2 py-1 rounded border text-slate-800">
                    admin@sportmanager.com
                  </code>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Contraseña:</span>
                  <code className="bg-white px-2 py-1 rounded border text-slate-800">
                    Admin123!
                  </code>
                </div>
                <p className="text-xs text-amber-600 mt-3 flex items-center space-x-1">
                  <span>⚠️</span>
                  <span>Cambia estas credenciales en tu primera sesión</span>
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-8">
              <Link 
                href="/" 
                className="text-slate-500 hover:text-slate-700 text-sm transition-colors inline-flex items-center space-x-1"
              >
                <span>←</span>
                <span>Volver al inicio</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 