import React, { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { VisualAnnotation } from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';

export const MARKER_PALETTE = [
  '#6389E8', // AI Blue
  '#20B8A6', // Medical Teal
  '#F59E0B', // Clinical Amber
  '#A855F7', // Violet
  '#22D3EE', // Cyan
];

export function getAnnotationColor(index: number): string {
  return MARKER_PALETTE[index % MARKER_PALETTE.length];
}

interface AnnotatedImageViewerProps {
  imageDataUrl: string;
  annotations: VisualAnnotation[];
  alt?: string;
  selectedId?: string | null;
  onSelectAnnotation?: (id: string | null) => void;
  showControlsOnly?: boolean;
}

export const AnnotatedImageViewer: React.FC<AnnotatedImageViewerProps> = ({
  imageDataUrl,
  annotations,
  alt = 'Uploaded radiographic or positioning image',
  selectedId: controlledSelectedId,
  onSelectAnnotation,
  showControlsOnly = false,
}) => {
  const { t, dir } = useTranslation();
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    annotations[0]?.id ?? null
  );
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const selectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;

  const setSelectedId = (id: string | null) => {
    if (onSelectAnnotation) {
      onSelectAnnotation(id);
    } else {
      setInternalSelectedId(id);
    }
  };

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [imageDataUrl]);

  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const handleZoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.35).toFixed(2))));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.35).toFixed(2)));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    const rect = e.currentTarget.getBoundingClientRect();
    const maxPanX = (rect.width * (zoom - 1)) / 2 + 48;
    const maxPanY = (rect.height * (zoom - 1)) / 2 + 48;
    setPan({
      x: Math.max(-maxPanX, Math.min(maxPanX, dragStartRef.current.panX + dx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const selectedAnnotation = annotations.find((a) => a.id === selectedId) ?? null;

  const getConfidenceLabel = (confidence: VisualAnnotation['confidence']) => {
    if (confidence === 'high') return t.annotations.confidenceHigh;
    if (confidence === 'moderate') return t.annotations.confidenceModerate;
    return t.annotations.confidenceApproximate;
  };

  const markerInverseScale = Number((1 / zoom).toFixed(4));

  const renderCanvas = (fullHeight: boolean) => (
    <div
      dir="ltr"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative overflow-hidden bg-[#0B1626] border select-none ${
        fullHeight
          ? 'flex-1 w-full rounded-2xl border-slate-700/70'
          : 'rounded-2xl border-slate-200/90 shadow-[0_12px_32px_-12px_rgba(16,29,48,0.28)]'
      } ${zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
    >
      {/* Top Overlay Controls (Always readable above image) */}
      <div className="absolute top-3 left-3 right-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
        <div>
          {!showControlsOnly && annotations.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAnnotations((prev) => !prev)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#101D30]/85 backdrop-blur-md border border-slate-600/70 text-xs font-medium text-slate-100 hover:bg-[#192D4A] transition-colors min-h-[36px] whitespace-nowrap shadow-md"
            >
              {showAnnotations ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-slate-300" />
                  <span>{t.annotations.hide}</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#20B8A6]" />
                  <span>{t.annotations.show}</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-full bg-[#101D30]/85 backdrop-blur-md border border-slate-600/70 p-0.5 shadow-md">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-200 hover:bg-[#1C304D] disabled:opacity-40 transition-colors"
              aria-label={t.annotations.zoomOut}
              title={t.annotations.zoomOut}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-mono-tech tabular-nums text-slate-200 min-w-[42px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 3}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-200 hover:bg-[#1C304D] disabled:opacity-40 transition-colors"
              aria-label={t.annotations.zoomIn}
              title={t.annotations.zoomIn}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={handleResetZoom}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#20B8A6] hover:bg-[#1C304D] transition-colors"
                aria-label={t.annotations.resetZoom}
                title={t.annotations.resetZoom}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="w-9 h-9 rounded-full bg-[#101D30]/85 backdrop-blur-md border border-slate-600/70 text-slate-100 hover:bg-[#192D4A] flex items-center justify-center transition-colors shadow-md"
            aria-label={
              isFullscreen ? t.annotations.exitFullscreen : t.annotations.fullscreen
            }
            title={
              isFullscreen ? t.annotations.exitFullscreen : t.annotations.fullscreen
            }
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-[#20B8A6]" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Zoomable Image + Synchronized SVG/Pin Overlay Stage */}
      <div
        className={`relative w-full flex items-center justify-center p-1.5 sm:p-2 ${
          fullHeight ? 'h-full' : 'min-h-[300px] sm:min-h-[380px] lg:min-h-[450px]'
        }`}
      >
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="relative inline-block max-w-full"
        >
          <img
            src={imageDataUrl}
            alt={alt}
            referrerPolicy="no-referrer"
            draggable={false}
            className={`block mx-auto object-contain w-auto h-auto max-w-full select-none ${
              fullHeight
                ? 'max-h-[calc(100vh-210px)]'
                : 'max-h-[380px] sm:max-h-[450px] lg:max-h-[500px]'
            }`}
          />

          {!showControlsOnly && showAnnotations && annotations.length > 0 && (
            <div className="absolute inset-0 pointer-events-none">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <defs>
                  <marker
                    id="annArrowDark"
                    markerWidth="4"
                    markerHeight="4"
                    refX="3"
                    refY="2"
                    orient="auto"
                  >
                    <polygon points="0 0, 4 2, 0 4" fill="#20B8A6" />
                  </marker>
                </defs>

                {annotations.map((ann) => {
                  if (
                    ann.type === 'arrow' &&
                    typeof ann.targetX === 'number' &&
                    typeof ann.targetY === 'number'
                  ) {
                    const startX = Math.max(4, Math.min(96, ann.x));
                    const startY = Math.max(6, Math.min(94, ann.y));
                    const endX = Math.max(2, Math.min(98, ann.targetX));
                    const endY = Math.max(2, Math.min(98, ann.targetY));
                    const isSelected = ann.id === selectedId;
                    return (
                      <line
                        key={`line-${ann.id}`}
                        x1={startX}
                        y1={startY}
                        x2={endX}
                        y2={endY}
                        stroke={isSelected ? '#FFFFFF' : '#20B8A6'}
                        strokeWidth={isSelected ? '1.05' : '0.7'}
                        strokeDasharray={
                          ann.confidence === 'approximate' ? '1.5 1' : undefined
                        }
                        markerEnd="url(#annArrowDark)"
                      />
                    );
                  }
                  return null;
                })}
              </svg>

              {annotations.map((ann, idx) => {
                const color = getAnnotationColor(idx);
                const isSelected = ann.id === selectedId;
                const pinX = Math.max(4, Math.min(96, ann.x));
                const pinY = Math.max(6, Math.min(94, ann.y));
                // Anchor label strictly inward toward image center so edge labels (e.g. Left Condyle) never clip
                const labelOnLeft = pinX > 50;
                const verticalLabelClass =
                  pinY <= 14
                    ? 'top-0 translate-y-0.5'
                    : pinY >= 86
                      ? 'bottom-0 translate-y-0'
                      : 'top-1/2 -translate-y-1/2';

                return (
                  <div
                    key={ann.id}
                    style={{
                      left: `${pinX}%`,
                      top: `${pinY}%`,
                      transform: `translate(-50%, -50%) scale(${markerInverseScale})`,
                      transformOrigin: 'center center',
                    }}
                    className={`pointer-events-auto absolute flex items-center justify-center ${
                      isSelected ? 'z-30' : 'z-10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(ann.id);
                      }}
                      title={ann.label}
                      aria-pressed={isSelected}
                      className={`relative rounded-full transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        isSelected ? 'scale-115' : 'hover:scale-105'
                      }`}
                    >
                      {ann.type === 'central_ray' ? (
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center border-2 bg-[#101D30]/90 text-white shadow-lg ${
                            isSelected
                              ? 'ring-2 ring-[#20B8A6] ring-offset-2 ring-offset-[#0B1626]'
                              : ''
                          }`}
                          style={{ borderColor: isSelected ? '#FFFFFF' : color }}
                        >
                          <Crosshair className="w-3.5 h-3.5" style={{ color }} />
                        </span>
                      ) : (
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white border-2 shadow-lg tabular-nums ${
                            isSelected
                              ? 'ring-2 ring-[#20B8A6] ring-offset-2 ring-offset-[#0B1626]'
                              : ''
                          }`}
                          style={{
                            backgroundColor: color,
                            borderColor: isSelected ? '#FFFFFF' : '#E2E8F0',
                          }}
                        >
                          {idx + 1}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(ann.id);
                      }}
                      aria-pressed={isSelected}
                      dir="auto"
                      className={`absolute ${verticalLabelClass} ${
                        labelOnLeft ? 'right-full mr-1.5' : 'left-full ml-1.5'
                      } inline-block w-max max-w-[112px] sm:max-w-[160px] px-2 py-0.5 sm:py-1 rounded-md text-[10px] sm:text-[11px] leading-tight text-start whitespace-normal backdrop-blur-md border shadow-md transition-all ${
                        isSelected
                          ? 'bg-[#101D30] text-white font-semibold border-[#20B8A6] ring-2 ring-[#20B8A6]/45'
                          : 'bg-[#101D30]/85 text-slate-100 font-medium border-slate-600/75 hover:bg-[#162742]'
                      }`}
                    >
                      {ann.label}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {renderCanvas(false)}

      {isFullscreen && (
        <div
          dir={dir}
          className="fixed inset-0 z-50 bg-[#050A14]/95 backdrop-blur-md p-3 sm:p-6 flex flex-col gap-3"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
        >
          <div className="flex items-center justify-between gap-3 shrink-0">
            <p className="text-sm sm:text-base font-semibold text-white truncate" dir="auto">
              {alt}
            </p>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="w-10 h-10 rounded-full bg-[#13233A] border border-slate-700 text-slate-200 hover:text-white hover:border-slate-500 flex items-center justify-center transition-colors shrink-0"
              aria-label={t.annotations.exitFullscreen}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {renderCanvas(true)}

          {!showControlsOnly && annotations.length > 0 && (
            <div className="shrink-0 rounded-2xl bg-[#101D30] border border-slate-700/80 p-3 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {annotations.map((ann, idx) => {
                  const color = getAnnotationColor(idx);
                  const active = ann.id === selectedId;
                  return (
                    <button
                      key={ann.id}
                      type="button"
                      onClick={() => setSelectedId(ann.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors min-h-[34px] ${
                        active
                          ? 'bg-[#1A3352] text-white border border-[#20B8A6]'
                          : 'bg-[#13233A] text-slate-300 border border-slate-700/70 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0 tabular-nums"
                        style={{ backgroundColor: color }}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate max-w-[180px]" dir="auto">
                        {ann.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedAnnotation && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs pt-1 border-t border-slate-800">
                  <p className="text-slate-200 leading-relaxed" dir="auto">
                    <span className="font-semibold text-white">
                      {selectedAnnotation.label}:{' '}
                    </span>
                    {selectedAnnotation.epistemicNote}
                  </p>
                  <span className="text-[11px] font-medium text-[#20B8A6] shrink-0">
                    {t.annotations.confidenceLabel}:{' '}
                    {getConfidenceLabel(selectedAnnotation.confidence)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};
