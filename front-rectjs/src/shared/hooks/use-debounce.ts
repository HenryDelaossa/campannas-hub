import { useEffect, useState } from "react";

/**
 * Retrasa la actualización de un valor hasta que el usuario deja de escribir.
 * Útil para evitar llamadas a la API en cada pulsación de tecla.
 *
 * @param value  El valor que se quiere debounce-ar (ej. texto de búsqueda)
 * @param delay  Tiempo en ms a esperar tras el último cambio (por defecto 400ms)
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cancelar el timer si el valor cambia antes de que se cumpla el delay
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
