import React, { Suspense } from 'react';
import { Spinner } from 'react-bootstrap';

interface LazyWrapperProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ height?: string }>;
  height?: string;
}

const DefaultFallback: React.FC<{ height?: string }> = ({ height = '200px' }) => (
  <div 
    className="d-flex justify-content-center align-items-center"
    style={{ height }}
  >
    <div className="text-center">
      <Spinner animation="border" variant="primary" />
      <div className="mt-2 text-muted">Cargando...</div>
    </div>
  </div>
);

export const LazyWrapper: React.FC<LazyWrapperProps> = ({ 
  children, 
  fallback: CustomFallback,
  height 
}) => {
  const FallbackComponent = CustomFallback ? CustomFallback : DefaultFallback;
  
  return (
    <Suspense fallback={<FallbackComponent height={height} />}>
      {children}
    </Suspense>
  );
};

export default LazyWrapper;