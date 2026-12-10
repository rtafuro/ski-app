import * as Location from "expo-location";
import { useEffect, useState } from "react"

import { UserLocation, LocationStatus } from './types'


/**
  * Chiede il permesso e segue la posizione dell'utente con la
  * massima precisione disponibile. La funzione usa due variabili
  * di stato: lo status, che indica se l'utente ha acconsentito a
  * condividere la posizione e location, che memorizza le coordinate
  * geografiche dell'utente una volta acconsentito.
  * @return void
  */
export function useLocation() {
    const [status, setStatus] = useState<LocationStatus>('loading');
    const [location, setLocation] = useState<UserLocation | null>(null);

    useEffect(() => {
        let subscription: Location.LocationSubscription | undefined;
        let cancelled = false;

        (async () => {
            try {
                const { granted } = await Location.requestForegroundPermissionsAsync()
                if (cancelled) return;
                if (!granted) { setStatus('denied'); return; }
                else { setStatus('granted'); }
                const sub = await Location.watchPositionAsync(
                    { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 2 },
                    ({ coords }) => 
                        setLocation({ 
                            longitude: coords.longitude, 
                            latitude: coords.latitude, 
                            altitude: coords.altitude, 
                            accuracy: coords.accuracy, 
                            altitudeAccuracy: coords.altitudeAccuracy 
                        })
                );
                // Se lo schermo è stato chiuso mentra aspettiamo
                if (cancelled) sub.remove();
                else subscription = sub;
            } catch {
                if (!cancelled) setStatus('unavailable');
            }
        })();

        return () => {
            cancelled = true;
            subscription?.remove();
        };
    }, []);
    
    return { status, location }
}