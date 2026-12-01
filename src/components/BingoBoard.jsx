import { useEffect, useState } from 'react';
import { BOARD_SIZE } from '../utils/boardGenerator';

const QUALITY_COLORS = {
  1: '#55FF55',
  2: '#5078ff',
  3: '#FAA61A',
};

const getQualityColor = (quality) => QUALITY_COLORS[quality] || '#7289DA';

const BingoBoard = ({
  boardRef,
  items,
  completedIndices,
  winIndices,
  onToggleCell,
  boardKey,
}) => {
  const [animatedIndices, setAnimatedIndices] = useState(new Set());
  const [tooltip, setTooltip] = useState({
    visible: false,
    name: '',
    quality: null,
    description: '',
    left: 'auto',
    right: 'auto',
    top: 0,
  });

  useEffect(() => {
    const timers = items.map((_, idx) =>
      setTimeout(() => {
        setAnimatedIndices((prev) => {
          const next = new Set(prev);
          next.add(idx);
          return next;
        });
      }, idx * 25)
    );

    return () => timers.forEach(clearTimeout);
  }, [items, boardKey]);

  const handleMouseMove = (e, item, index) => {
    const isLastColumn = index % BOARD_SIZE === BOARD_SIZE - 1 && window.innerWidth < 600;

    setTooltip({
      visible: true,
      name: item.name,
      quality: item.quality ?? item.weight ?? null,
      description: item.description ? String(item.description).trim() : '',
      left: isLastColumn ? 'auto' : `${e.clientX + 10}px`,
      right: isLastColumn ? `${window.innerWidth - e.clientX + 15}px` : 'auto',
      top: `${e.clientY + 10}px`,
    });
  };

  const handleMouseLeave = () => {
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div id="bingo-board-wrapper" className="mx-auto mt-2 pb-1">
      <div ref={boardRef} id="bingo-board" key={boardKey}>
        {items.map((item, idx) => {
          const qualityValue = item.quality ?? item.weight;

          return (
            <div
              key={`${boardKey}-${idx}`}
              data-alt={item.name}
              style={{ '--quality-color': getQualityColor(qualityValue) }}
              onClick={() => onToggleCell(idx)}
              onMouseMove={(e) => handleMouseMove(e, item, idx)}
              onMouseLeave={handleMouseLeave}
              className={[
                'item-cell',
                animatedIndices.has(idx) ? 'animate-in' : '',
                completedIndices.has(idx) ? 'completed' : '',
                winIndices.has(idx) ? 'win-line' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {item.image ? (
                <img src={item.image} alt={item.name} className="item-image" />
              ) : (
                <span className="item-name">{item.name}</span>
              )}
            </div>
          );
        })}
      </div>

      {tooltip.visible && (
        <div
          id="image-tooltip"
          style={{
            display: 'block',
            left: tooltip.left,
            right: tooltip.right,
            top: tooltip.top,
          }}
        >
          <div style={{ color: getQualityColor(tooltip.quality), fontWeight: 700 }}>
            {tooltip.quality != null ? `${tooltip.quality}: ` : ''}
            {tooltip.name}
          </div>
          {tooltip.description && (
            <div style={{ fontSize: '12px', color: '#DCDDDE', marginTop: '2px' }}>
              {tooltip.description}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BingoBoard;