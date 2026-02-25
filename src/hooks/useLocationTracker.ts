import { useEffect, useRef } from 'react';
import api from '../services/api';

const LOCATION_UPDATE_INTERVAL = 15000; // 15 segundos

export function useLocationTracker(entregaId: string | null) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const sendLocationUpdate = () => {
    if (!entregaId) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          await api.post(`/motorista/entregas/${entregaId}/localizacao`, { latitude, longitude });
        } catch (error) {
          console.error('Falha ao enviar atualização de localização:', error);
        }
      },
      (error) => {
        console.error('Erro ao obter geolocalização:', error);
      },
      { enableHighAccuracy: true }
    );
  };

  const startTracking = () => {
    if (intervalRef.current) {
      stopTracking();
    }
    sendLocationUpdate(); // Envia a primeira atualização imediatamente
    intervalRef.current = setInterval(sendLocationUpdate, LOCATION_UPDATE_INTERVAL);
  };

  const stopTracking = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    // Limpa o intervalo quando o componente é desmontado
    return () => stopTracking();
  }, []);

  return { startTracking, stopTracking };
}
