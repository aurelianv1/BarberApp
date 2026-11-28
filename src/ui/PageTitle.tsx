import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

export function PageTitle({ title }: { title: string }) {
  useFocusEffect(
    useCallback(() => {
      document.title = title;
    }, [title]),
  );
  return null;
}
