import { useEffect, useState } from 'react';

// Tunda pembaruan nilai pencarian 400 ms agar server tidak dibanjiri request per ketikan
export const useDebounce = <T,>(value: T, delayMs = 400): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
};
