'use client';
import { TournamentDetailPage } from '@/pages/TournamentDetailPage';
import { useParams, useRouter } from 'next/navigation';

export default function TournamentDetailPageRoute() {
  const params = useParams();
  const router = useRouter();
  
  // Verificar que params no sea null y que id exista
  if (!params || !params.id) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar el torneo</h1>
          <p className="text-gray-600 mb-4">No se pudo obtener el ID del torneo</p>
          <button 
            onClick={() => router.push('/dashboard/tournaments')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Volver a Torneos
          </button>
        </div>
      </div>
    );
  }
  
  const tournamentId = params.id as string;

  return (
    <TournamentDetailPage 
      tournamentId={tournamentId}
      onBack={() => router.push('/dashboard/tournaments')}
    />
  );
} 