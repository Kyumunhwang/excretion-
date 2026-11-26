/**
 * SmartboardDrawCanvas.tsx
 * Full-viewport transparent HTML5 Canvas overlay when `drawMode` is true.
 * Supports mouse, touch, and stylus via Pointer Events with Red/Blue/Yellow pens,
 * Highlighter, Eraser, and Clear All without blocking UI controls when `drawMode` is false.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Highlighter, Pen, Trash2, X } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export interface SmartboardDrawCanvasProps {
  /** Optional override for drawMode; defaults to context `drawMode` */
  active?: boolean;
}

type DrawTool = 'pen_red' | 'pen_blue' | 'pen_yellow' | 'highlighter' | 'eraser';

interface ToolConfig {
  id: DrawTool;
  labelKo: string;
  color: string;
  lineWidth: number;
  alpha: number;
  isEraser?: boolean;
  isHighlighter?: boolean;
}

const TOOLS: ToolConfig[] = [
  { id: 'pen_red', labelKo: '빨강 펜', color: '#EF4444', lineWidth: 4, alpha: 1 },
  { id: 'pen_blue', labelKo: '파랑 펜', color: '#2563EB', lineWidth: 4, alpha: 1 },
  { id: 'pen_yellow', labelKo: '노랑 펜', color: '#EAB308', lineWidth: 4, alpha: 1 },
  {
    id: 'highlighter',
    labelKo: '형광펜',
    color: '#FDE047',
    lineWidth: 20,
    alpha: 0.35,
    isHighlighter: true,
  },
  {
    id: 'eraser',
    labelKo: '지우개',
    color: '#FFFFFF',
    lineWidth: 28,
    alpha: 1,
    isEraser: true,
  },
];

export const SmartboardDrawCanvas: React.FC<SmartboardDrawCanvasProps> = ({ active }) => {
  const { drawMode, setDrawMode } = useSimulation();
  const isDrawActive = active !== undefined ? active : drawMode;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [selectedTool, setSelectedTool] = useState<DrawTool>('pen_red');
  const [hasStrokes, setHasStrokes] = useState<boolean>(false);

  // Maintain crisp DPR-scaled full-viewport canvas while preserving strokes on resize
  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const targetW = Math.floor(width * dpr);
    const targetH = Math.floor(height * dpr);

    if (canvas.width === targetW && canvas.height === targetH) return;

    // Preserve existing drawing before resizing
    let snapshot: HTMLCanvasElement | null = null;
    if (canvas.width > 0 && canvas.height > 0) {
      snapshot = document.createElement('canvas');
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      const snapCtx = snapshot.getContext('2d');
      snapCtx?.drawImage(canvas, 0, 0);
    }

    canvas.width = targetW;
    canvas.height = targetH;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (snapshot) {
        ctx.drawImage(snapshot, 0, 0, width, height);
      }
    }
  }, []);

  useEffect(() => {
    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);
    return () => window.removeEventListener('resize', syncCanvasSize);
  }, [syncCanvasSize]);

  const currentToolConfig = TOOLS.find((t) => t.id === selectedTool) ?? TOOLS[0];

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const drawSegment = (
    from: { x: number; y: number },
    to: { x: number; y: number }
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = currentToolConfig.lineWidth;

    if (currentToolConfig.isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = currentToolConfig.alpha;
      ctx.strokeStyle = currentToolConfig.color;
    }

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawActive) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCoords(e);
    lastPointRef.current = pt;
    drawSegment(pt, { x: pt.x + 0.1, y: pt.y + 0.1 });
    setHasStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawActive || !isDrawingRef.current || !lastPointRef.current) return;
    e.preventDefault();
    const pt = getCoords(e);
    drawSegment(lastPointRef.current, pt);
    lastPointRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleClearAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    setHasStrokes(false);
  };

  return (
    <>
      {/* Full-viewport transparent drawing surface; non-blocking when drawMode is false */}
      <canvas
        ref={canvasRef}
        aria-label="전자칠판 판서 오버레이"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 8500,
          pointerEvents: isDrawActive ? 'auto' : 'none',
          touchAction: isDrawActive ? 'none' : 'auto',
          cursor: isDrawActive
            ? currentToolConfig.isEraser
              ? 'cell'
              : 'crosshair'
            : 'default',
        }}
      />

      {/* Pen Palette — shown only while drawMode is active */}
      {isDrawActive && (
        <div
          role="toolbar"
          aria-label="판서 펜 도구 선택"
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9100,
            background: 'rgba(15, 23, 42, 0.96)',
            border: '2px solid #22C55E',
            borderRadius: '16px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.4)',
            color: '#F8FAFC',
          }}
        >
          <span
            style={{
              fontSize: '13px',
              fontWeight: 800,
              color: '#4ADE80',
              paddingRight: '6px',
              borderRight: '1px solid #334155',
            }}
          >
            판서 중
          </span>

          {TOOLS.map((tool) => {
            const selected = selectedTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setSelectedTool(tool.id)}
                aria-pressed={selected}
                title={tool.labelKo}
                style={{
                  minHeight: '44px',
                  padding: '6px 12px',
                  borderRadius: '10px',
                  border: `2px solid ${selected ? '#FFFFFF' : '#334155'}`,
                  background: selected ? '#334155' : '#1E293B',
                  color: '#F8FAFC',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {tool.isEraser ? (
                  <Eraser size={16} color="#E2E8F0" />
                ) : tool.isHighlighter ? (
                  <Highlighter size={16} color={tool.color} />
                ) : (
                  <Pen size={16} color={tool.color} />
                )}
                <span>{tool.labelKo}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleClearAll}
            disabled={!hasStrokes}
            title="판서 내용 모두 지우기"
            style={{
              minHeight: '44px',
              padding: '6px 12px',
              borderRadius: '10px',
              border: '1.5px solid #475569',
              background: '#1E293B',
              color: hasStrokes ? '#FCA5A5' : '#64748B',
              fontSize: '14px',
              fontWeight: 700,
              cursor: hasStrokes ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Trash2 size={16} />
            모두 지우기
          </button>

          <button
            type="button"
            onClick={() => setDrawMode(false)}
            title="판서 모드 종료"
            style={{
              minHeight: '44px',
              padding: '6px 12px',
              borderRadius: '10px',
              border: 'none',
              background: '#EF4444',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <X size={16} />
            판서 종료
          </button>
        </div>
      )}
    </>
  );
};

export default SmartboardDrawCanvas;
