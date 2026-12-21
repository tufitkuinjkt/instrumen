import { useEffect, useState } from 'react';

export function useLocalDraft(storageKey, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        return { ...initialValue, ...JSON.parse(raw) };
      }
    } catch {
      // Abaikan error parsing draft
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Abaikan jika quota storage penuh
    }
  }, [storageKey, value]);

  const clearDraft = () => {
    setValue(initialValue);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Abaikan
    }
  };

  return [value, setValue, clearDraft];
}
