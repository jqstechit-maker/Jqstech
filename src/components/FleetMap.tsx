import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useState } from 'react';

// Corrige o problema com o ícone padrão do Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

interface LocationData {
    entregaId: string;
    motorista: string;
    veiculo: string;
    latitude: number;
    longitude: number;
}

export default function FleetMap() {
    const [locations, setLocations] = useState<Record<string, LocationData>>({});

    useEffect(() => {
        const ws = new WebSocket(`ws://${window.location.host}`);

        ws.onopen = () => {
            console.log('Conectado ao servidor WebSocket');
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setLocations(prev => ({ ...prev, [data.entregaId]: data }));
        };

        ws.onclose = () => {
            console.log('Desconectado do servidor WebSocket');
        };

        return () => {
            ws.close();
        };
    }, []);

    return (
        <MapContainer center={[-15.7801, -47.9292]} zoom={4} style={{ height: '100%', width: '100%' }}>
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {Object.values(locations).map(loc => (
                <Marker key={loc.entregaId} position={[loc.latitude, loc.longitude]}>
                    <Popup>
                        Motorista: {loc.motorista}<br />
                        Veículo: {loc.veiculo}
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
