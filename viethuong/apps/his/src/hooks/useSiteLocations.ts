import type { Location } from '@medplum/fhirtypes';
import { useMedplum, useMedplumProfile } from '@medplum/react';
import { useEffect, useState } from 'react';
import type { ActiveSite } from '../lib/site';
import {
  loadSiteLocations,
  rememberPreferredLocation,
  resolveDefaultLocationId,
} from '../lib/locations';

export function useSiteLocations(site: ActiveSite | undefined): {
  locations: Location[];
  locationId: string | null;
  setLocationId: (id: string | null) => void;
  ready: boolean;
} {
  const medplum = useMedplum();
  const profile = useMedplumProfile();
  const [locations, setLocations] = useState<Location[]>([]);
  const [locationId, setLocationIdState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!site?.organizationId) {
      setLocations([]);
      setLocationIdState(null);
      setReady(true);
      return;
    }
    let cancelled = false;
    setReady(false);
    (async () => {
      try {
        const locs = await loadSiteLocations(medplum, site);
        if (cancelled) return;
        setLocations(locs);
        const practitionerId =
          profile?.resourceType === 'Practitioner' ? profile.id : undefined;
        const defaultId = await resolveDefaultLocationId(medplum, site, locs, practitionerId);
        if (!cancelled) setLocationIdState(defaultId || null);
      } catch {
        if (!cancelled) {
          setLocations([]);
          setLocationIdState(null);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site, profile]);

  const setLocationId = (id: string | null): void => {
    setLocationIdState(id);
    if (id && site) rememberPreferredLocation(site, id);
  };

  return { locations, locationId, setLocationId, ready };
}
