import { useMemo, useCallback, useRef, useEffect, useState } from 'react';

/**
 * Hook para optimizar renders con memoización inteligente
 */
export const useOptimizedRender = <T extends Record<string, unknown>>(
  dependencies: T,
  callback?: (prevDeps: T, currentDeps: T) => boolean
) => {
  const prevDepsRef = useRef<T>(dependencies);
  const renderCountRef = useRef(0);

  const hasChanged = useMemo(() => {
    const prev = prevDepsRef.current;
    
    // Si hay callback personalizado, usarlo
    if (callback) {
      return callback(prev, dependencies);
    }

    // Comparación shallow por defecto
    const keys = Object.keys(dependencies);
    for (const key of keys) {
      if (prev[key] !== dependencies[key]) {
        return true;
      }
    }
    return false;
  }, [dependencies, callback]);

  useEffect(() => {
    if (hasChanged) {
      prevDepsRef.current = dependencies;
      renderCountRef.current++;
    }
  }, [hasChanged, dependencies]);

  return {
    shouldRender: hasChanged,
    renderCount: renderCountRef.current,
    dependencies
  };
};

/**
 * Hook para debounce de valores (útil para búsquedas)
 */
export const useDebouncedValue = <T>(value: T, delay: number = 300): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Hook para throttle de funciones (útil para scroll, resize, etc.)
 */
export const useThrottle = <T extends (...args: unknown[]) => unknown>(
  callback: T,
  delay: number = 100
): T => {
  const throttleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCallRef = useRef<number>(0);

  return useCallback((...args: Parameters<T>) => {
    const now = Date.now();
    
    if (now - lastCallRef.current >= delay) {
      callback(...args);
      lastCallRef.current = now;
    } else if (!throttleRef.current) {
      throttleRef.current = setTimeout(() => {
        callback(...args);
        lastCallRef.current = Date.now();
        throttleRef.current = null;
      }, delay - (now - lastCallRef.current));
    }
  }, [callback, delay]) as T;
};

/**
 * Hook para caché de valores costosos con TTL
 */
export const useCache = <T>(
  key: string,
  getValue: () => T | Promise<T>,
  ttl: number = 5 * 60 * 1000 // 5 minutos por defecto
) => {
  const cacheRef = useRef<Map<string, { value: T; timestamp: number }>>(new Map());

  const getCachedValue = useCallback(async (): Promise<T> => {
    const cached = cacheRef.current.get(key);
    const now = Date.now();

    if (cached && (now - cached.timestamp) < ttl) {
      return cached.value;
    }

    const value = await getValue();
    cacheRef.current.set(key, { value, timestamp: now });
    
    // Limpiar cache expirado
    for (const [cacheKey, cacheItem] of cacheRef.current.entries()) {
      if ((now - cacheItem.timestamp) >= ttl) {
        cacheRef.current.delete(cacheKey);
      }
    }

    return value;
  }, [key, getValue, ttl]);

  const invalidateCache = useCallback((cacheKey?: string) => {
    if (cacheKey) {
      cacheRef.current.delete(cacheKey);
    } else {
      cacheRef.current.clear();
    }
  }, []);

  return {
    getCachedValue,
    invalidateCache,
    cacheSize: cacheRef.current.size
  };
};

/**
 * Hook para virtual scrolling (útil para listas grandes)
 */
export const useVirtualScroll = <T>(
  items: T[],
  itemHeight: number,
  containerHeight: number
) => {
  const [scrollTop, setScrollTop] = useState(0);

  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(
    startIndex + Math.ceil(containerHeight / itemHeight) + 1,
    items.length - 1
  );

  const visibleItems = useMemo(() => {
    return items.slice(startIndex, endIndex + 1).map((item, index) => ({
      item,
      index: startIndex + index,
      offsetY: (startIndex + index) * itemHeight
    }));
  }, [items, startIndex, endIndex, itemHeight]);

  const totalHeight = items.length * itemHeight;

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return {
    visibleItems,
    totalHeight,
    handleScroll,
    startIndex,
    endIndex
  };
};

