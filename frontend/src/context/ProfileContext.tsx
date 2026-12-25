import {
  createContext,
  useContext,
  useState,
  ReactNode,
  ReactElement,
} from 'react';
import { CustomerResponse } from '@/types';

const PROFILE_KEY = 'mb-profile';

interface ProfileContextValue {
  profile: CustomerResponse | null;
  setProfile: (profile: CustomerResponse) => void;
  logout: () => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }): ReactElement {
  // initialise synchronously so Guard never sees null on first render
  const [profile, setProfileState] = useState<CustomerResponse | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = window.localStorage.getItem(PROFILE_KEY);
      return stored ? (JSON.parse(stored) as CustomerResponse) : null;
    } catch {
      window.localStorage.removeItem(PROFILE_KEY);
      return null;
    }
  });

  function setProfile(p: CustomerResponse) {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    setProfileState(p);
  }

  function logout() {
    window.localStorage.removeItem(PROFILE_KEY);
    setProfileState(null);
  }

  return (
    <ProfileContext.Provider value={{ profile, setProfile, logout }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
