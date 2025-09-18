import React from 'react';
import { Spinner } from 'react-bootstrap';
import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  variant?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger';
  centered?: boolean;
  fullScreen?: boolean;
  animated?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  text = 'Cargando...',
  variant = 'primary',
  centered = true,
  fullScreen = false,
  animated = true
}) => {
  const getSpinnerSize = () => {
    switch (size) {
      case 'sm':
        return { width: '1rem', height: '1rem' };
      case 'lg':
        return { width: '3rem', height: '3rem' };
      default:
        return { width: '2rem', height: '2rem' };
    }
  };

  const spinnerContent = (
    <div className={`d-flex flex-column align-items-center ${centered ? 'justify-content-center' : ''}`}>
      {animated ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Spinner 
            animation="border" 
            variant={variant}
            style={getSpinnerSize()}
          />
        </motion.div>
      ) : (
        <Spinner 
          animation="border" 
          variant={variant}
          style={getSpinnerSize()}
        />
      )}
      
      {text && (
        <motion.p 
          className={`mt-3 mb-0 text-${variant} ${size === 'sm' ? 'small' : ''}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          {text}
        </motion.p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div 
        className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-white bg-opacity-75"
        style={{ zIndex: 9999 }}
      >
        {spinnerContent}
      </div>
    );
  }

  return (
    <div className={`loading-spinner ${centered ? 'text-center py-4' : ''}`}>
      {spinnerContent}
    </div>
  );
};

export default LoadingSpinner;