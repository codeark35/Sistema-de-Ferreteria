import React, { memo, useMemo } from 'react';
import { Table } from 'react-bootstrap';
import { useVirtualScroll } from '../../hooks/usePerformanceOptimization';

interface VirtualizedTableProps<T> {
  data: T[];
  columns: Array<{
    key: keyof T;
    label: string;
    render?: (value: T[keyof T], item: T, index: number) => React.ReactNode;
    width?: string;
    sortable?: boolean;
  }>;
  itemHeight?: number;
  containerHeight?: number;
  onRowClick?: (item: T, index: number) => void;
  className?: string;
}

function VirtualizedTable<T extends Record<string, unknown>>({
  data,
  columns,
  itemHeight = 60,
  containerHeight = 400,
  onRowClick,
  className = ''
}: VirtualizedTableProps<T>) {
  const { visibleItems, totalHeight, handleScroll } = useVirtualScroll(
    data,
    itemHeight,
    containerHeight
  );

  const tableContent = useMemo(() => (
    <div 
      className={`table-responsive ${className}`}
      style={{ height: containerHeight, overflowY: 'auto' }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <Table hover className="mb-0">
          <thead className="table-light position-sticky" style={{ top: 0, zIndex: 10 }}>
            <tr>
              {columns.map((column, index) => (
                <th 
                  key={`${String(column.key)}-${index}`}
                  style={{ width: column.width }}
                  className="border-0 fw-semibold"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleItems.map(({ item, index, offsetY }) => (
              <tr
                key={`row-${index}`}
                style={{ 
                  position: 'absolute',
                  top: offsetY + 40, // Offset para el header
                  width: '100%',
                  height: itemHeight,
                  display: 'table',
                  tableLayout: 'fixed'
                }}
                onClick={() => onRowClick?.(item, index)}
                className={onRowClick ? 'cursor-pointer' : ''}
              >
                {columns.map((column, colIndex) => {
                  const value = item[column.key];
                  const cellContent = column.render 
                    ? column.render(value, item, index)
                    : String(value || '');

                  return (
                    <td 
                      key={`cell-${index}-${colIndex}`}
                      style={{ 
                        width: column.width,
                        height: itemHeight,
                        verticalAlign: 'middle',
                        display: 'table-cell'
                      }}
                      className="border-bottom"
                    >
                      {cellContent}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  ), [
    visibleItems, 
    columns, 
    totalHeight, 
    containerHeight, 
    className, 
    handleScroll, 
    itemHeight, 
    onRowClick
  ]);

  return tableContent;
}

// Memoizar el componente para evitar re-renders innecesarios
const MemoizedVirtualizedTable = memo(VirtualizedTable) as <T extends Record<string, unknown>>(
  props: VirtualizedTableProps<T>
) => React.ReactElement;

export default MemoizedVirtualizedTable;