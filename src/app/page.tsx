import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Trophy, Users, Calendar, Award, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Trophy className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">SportManager</h1>
          </div>
          <div className="space-x-4">
            <Link href="/login">
              <Button>Iniciar Sesión</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Gestiona Torneos Deportivos
            <span className="text-blue-600 block">Como Nunca Antes</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            La plataforma completa para organizar equipos, crear torneos, 
            gestionar resultados y mostrar estadísticas en tiempo real.
          </p>
          <div className="space-x-4">
            <Link href="/login">
              <Button size="lg">Acceder al Sistema</Button>
            </Link>
          </div>
          
          {/* Admin Notice */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg max-w-2xl mx-auto">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-blue-900">Sistema Administrativo</h3>
            </div>
            <p className="text-blue-700 text-sm">
              El acceso a SportManager es gestionado por administradores. 
              Para obtener una cuenta, contacta con tu administrador deportivo.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Todo lo que necesitas para gestionar deportes
          </h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Desde la gestión de equipos hasta la visualización de resultados, 
            nuestra plataforma te ofrece todas las herramientas necesarias.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="text-center">
            <CardHeader>
              <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Gestión de Equipos</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Registra y administra equipos con información completa 
                de jugadores y estadísticas.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Calendar className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Torneos</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Crea y gestiona torneos con diferentes formatos: 
                eliminación, liga, copa y más.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Trophy className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Resultados</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Registra resultados en tiempo real y genera 
                estadísticas automáticas.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Award className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Clasificaciones</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Visualiza tablas de posiciones y estadísticas 
                actualizadas automáticamente.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Info Section */}
      <section className="bg-gray-100 py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Sistema Profesional de Gestión Deportiva
          </h3>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            SportManager está diseñado para organizaciones deportivas que necesitan 
            un control total sobre sus competiciones y estadísticas.
          </p>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-lg">
              <Shield className="h-8 w-8 text-blue-600 mx-auto mb-4" />
              <h4 className="font-semibold mb-2">Acceso Controlado</h4>
              <p className="text-sm text-gray-600">
                Solo usuarios autorizados pueden acceder y gestionar información.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg">
              <Trophy className="h-8 w-8 text-green-600 mx-auto mb-4" />
              <h4 className="font-semibold mb-2">Gestión Profesional</h4>
              <p className="text-sm text-gray-600">
                Herramientas avanzadas para administradores deportivos.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg">
              <Award className="h-8 w-8 text-purple-600 mx-auto mb-4" />
              <h4 className="font-semibold mb-2">Resultados Públicos</h4>
              <p className="text-sm text-gray-600">
                Los resultados y estadísticas se muestran públicamente.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Trophy className="h-6 w-6" />
            <span className="text-lg font-semibold">SportManager</span>
          </div>
          <p className="text-gray-400">
            © 2024 SportManager. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
