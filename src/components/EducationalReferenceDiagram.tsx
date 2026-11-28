import React from 'react';
import { EducationalImage } from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';

interface EducationalReferenceDiagramProps {
  diagram: EducationalImage;
  sid: string;
  crAngle: string;
}

/**
 * Clean clinical technical schematic illustrating X-ray tube, Central Ray (CR),
 * patient/part orientation, Image Receptor (IR), and SID geometry.
 */
export const EducationalReferenceDiagram: React.FC<EducationalReferenceDiagramProps> = ({
  diagram,
  sid,
  crAngle,
}) => {
  const { t } = useTranslation();
  const preset = diagram.beamGeometryPreset;
  const isErect =
    preset === 'chest-pa' ||
    preset === 'chest-lat' ||
    preset === 'spine-cervical-lat' ||
    preset === 'skull-pa' ||
    preset === 'skull-lat';
  const isAngledCaudad = preset === 'skull-pa' || preset === 'skull-towne';
  const isAngledFoot = preset === 'lower-foot-ap';
  const isLateral =
    preset === 'chest-lat' ||
    preset === 'skull-lat' ||
    preset === 'spine-cervical-lat' ||
    preset === 'spine-lumbar-lat' ||
    preset === 'hip-frog';

  return (
    <div className="rounded-2xl bg-[#101D30] text-white p-4 sm:p-5 overflow-hidden">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <p className="text-[11px] font-medium tracking-wider uppercase text-[#20B8A6]">
            {t.explorer.schematicHeader}
          </p>
          <h4 className="text-sm font-semibold text-white mt-0.5">
            {diagram.title}
          </h4>
        </div>
        <span className="font-mono-tech text-xs text-slate-300 whitespace-nowrap shrink-0">
          SID {sid.split('(')[0].trim()}
        </span>
      </div>

      <div dir="ltr" className="rounded-xl bg-[#0B1524] border border-white/10 p-3">
        <svg
          viewBox="0 0 360 156"
          className="w-full h-auto max-h-44"
          role="img"
          aria-label={diagram.title}
        >
          <defs>
            <pattern id="gridPattern" width="18" height="18" patternUnits="userSpaceOnUse">
              <path
                d="M 18 0 L 0 0 0 18"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeWidth="0.75"
              />
            </pattern>
            <marker
              id="crArrow"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#20B8A6" />
            </marker>
          </defs>

          <rect x="0" y="0" width="360" height="156" fill="url(#gridPattern)" rx="8" />

          {isErect ? (
            <>
              <rect x="28" y="54" width="34" height="24" rx="4" fill="#1E2E46" stroke="#6389E8" strokeWidth="1.5" />
              <rect x="62" y="61" width="8" height="10" rx="1.5" fill="#6389E8" />
              <text x="45" y="45" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                TUBE
              </text>

              <polygon
                points={
                  isAngledCaudad
                    ? '70,66 266,46 266,118'
                    : '70,66 266,34 266,100'
                }
                fill="rgba(32, 184, 166, 0.08)"
              />

              <line
                x1="70"
                y1="66"
                x2="258"
                y2={isAngledCaudad ? '84' : '66'}
                stroke="#20B8A6"
                strokeWidth="2"
                strokeDasharray="4 3"
                markerEnd="url(#crArrow)"
              />
              <text
                x="156"
                y={isAngledCaudad ? '65' : '58'}
                textAnchor="middle"
                fill="#20B8A6"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                CR ({crAngle.split('(')[0].trim()})
              </text>

              <g transform="translate(226, 28)">
                <circle cx="14" cy="14" r="9" fill="none" stroke="#E2E8F0" strokeWidth="1.6" />
                {isLateral ? (
                  <rect x="6" y="26" width="16" height="58" rx="7" fill="rgba(99,137,232,0.16)" stroke="#E2E8F0" strokeWidth="1.6" />
                ) : (
                  <rect x="2" y="26" width="24" height="58" rx="8" fill="rgba(99,137,232,0.16)" stroke="#E2E8F0" strokeWidth="1.6" />
                )}
                <text x="14" y="99" textAnchor="middle" fill="#CBD5E1" fontSize="8.5">
                  PART
                </text>
              </g>

              <rect x="268" y="24" width="10" height="92" rx="2.5" fill="#6389E8" />
              <text x="296" y="70" fill="#93C5FD" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                IR
              </text>

              <line x1="45" y1="138" x2="273" y2="138" stroke="#64748B" strokeWidth="1" />
              <line x1="45" y1="133" x2="45" y2="143" stroke="#64748B" strokeWidth="1" />
              <line x1="273" y1="133" x2="273" y2="143" stroke="#64748B" strokeWidth="1" />
              <text x="159" y="149" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                SID: {sid}
              </text>
            </>
          ) : (
            <>
              <rect x="163" y="16" width="34" height="20" rx="4" fill="#1E2E46" stroke="#6389E8" strokeWidth="1.5" />
              <rect x="175" y="36" width="10" height="6" rx="1.5" fill="#6389E8" />
              <text x="218" y="29" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                TUBE
              </text>

              <polygon
                points={
                  isAngledFoot
                    ? '180,42 128,118 220,118'
                    : '180,42 136,118 224,118'
                }
                fill="rgba(32, 184, 166, 0.09)"
              />

              <line
                x1="180"
                y1="42"
                x2={isAngledFoot ? '164' : '180'}
                y2="112"
                stroke="#20B8A6"
                strokeWidth="2"
                strokeDasharray="4 3"
                markerEnd="url(#crArrow)"
              />
              <text
                x="238"
                y="76"
                fill="#20B8A6"
                fontSize="8.5"
                fontFamily="IBM Plex Mono, monospace"
              >
                CR ({crAngle.split('(')[0].trim()})
              </text>

              <rect
                x="138"
                y="96"
                width="84"
                height="18"
                rx="9"
                fill="rgba(99,137,232,0.16)"
                stroke="#E2E8F0"
                strokeWidth="1.6"
              />
              <text x="180" y="108" textAnchor="middle" fill="#E2E8F0" fontSize="8.5">
                PART
              </text>

              <rect x="116" y="120" width="128" height="8" rx="2.5" fill="#6389E8" />
              <text x="255" y="127" fill="#93C5FD" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                IR
              </text>

              <line x1="78" y1="26" x2="78" y2="124" stroke="#64748B" strokeWidth="1" />
              <line x1="73" y1="26" x2="83" y2="26" stroke="#64748B" strokeWidth="1" />
              <line x1="73" y1="124" x2="83" y2="124" stroke="#64748B" strokeWidth="1" />
              <text x="68" y="78" textAnchor="end" fill="#94A3B8" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                SID
              </text>
              <text x="180" y="146" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                {sid}
              </text>
            </>
          )}
        </svg>
      </div>

      <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{diagram.caption}</p>
    </div>
  );
};
