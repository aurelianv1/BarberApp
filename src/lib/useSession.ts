import { useEffect, useState } from 'react';

import { supabase } from './supabase';

export type SessionState = 'loading' | 'signed-out' | 'signed-in';

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>('loading');
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState(session ? 'signed-in' : 'signed-out');
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return state;
}
