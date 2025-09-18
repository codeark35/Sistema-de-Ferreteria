import React from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  content: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  iconSize?: number;
  className?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  content,
  placement = 'top',
  iconSize = 16,
  className = ''
}) => {
  return (
    <OverlayTrigger
      placement={placement}
      overlay={
        <Tooltip id="info-tooltip" className="custom-tooltip">
          {content}
        </Tooltip>
      }
    >
      <span className={`info-tooltip-trigger ${className}`}>
        <HelpCircle 
          size={iconSize} 
          className="text-muted cursor-pointer" 
          style={{ cursor: 'pointer' }}
        />
      </span>
    </OverlayTrigger>
  );
};

export default InfoTooltip;