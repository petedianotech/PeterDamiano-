'use client';

import React, { useState } from 'react';

export function MulanjePeakGlyph({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3 24L11.5 10L17 18.5L21.5 12.5L29 24H3Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M11.5 10L14 14.5" stroke="#F2B705" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="24" cy="8" r="2" fill="#F2B705" />
    </svg>
  );
}

export function ScrolfedEmblemSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="6" width="16" height="24" rx="3.5" stroke="#F2B705" strokeWidth="1.75" />
      <rect x="14" y="10" width="18" height="14" rx="3" fill="#111318" stroke="currentColor" strokeWidth="1.75" />
      <path d="M21 14.5L26 17L21 19.5V14.5Z" fill="#F2B705" />
      <path d="M9 12H11M9 24H12" stroke="#F2B705" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function WebArchitectureSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="5" width="30" height="24" rx="3" stroke="currentColor" strokeWidth="1.75" />
      <path d="M3 11H33" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7.5" cy="8" r="1" fill="#F2B705" />
      <circle cx="11" cy="8" r="1" fill="currentColor" opacity="0.5" />
      <path d="M12.5 17L9 20L12.5 23M23.5 17L27 20L23.5 23M19.5 16L16.5 24" stroke="#F2B705" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloudRealtimeSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="18" cy="10" rx="11" ry="4" stroke="currentColor" strokeWidth="1.75" />
      <path d="M7 10V18C7 20.209 11.925 22 18 22C24.075 22 29 20.209 29 18V10" stroke="currentColor" strokeWidth="1.75" />
      <path d="M7 18V26C7 28.209 11.925 30 18 30C24.075 30 29 28.209 29 26V18" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="24" cy="14" r="1.5" fill="#F2B705" />
      <circle cx="24" cy="22" r="1.5" fill="#38BDF8" />
    </svg>
  );
}

export function NativeMobileSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="9" y="3" width="18" height="30" rx="3.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M15 7H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 21V15M18 23V13M22 20V16" stroke="#F2B705" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="29" r="1.25" fill="currentColor" />
    </svg>
  );
}

export function HardwareTelemetrySvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="11" y="11" width="14" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.75" />
      <rect x="15" y="15" width="6" height="6" rx="1" fill="#F2B705" />
      <path d="M15 5V11M21 5V11M15 25V31M21 25V31M5 15H11M5 21H11M25 15H31M25 21H31" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

interface TelemetryNode {
  id: 'sensor' | 'mcu' | 'local' | 'remote';
  step: string;
  label: string;
  summary: string;
  detail: string;
}

const TELEMETRY_NODES: TelemetryNode[] = [
  {
    id: 'sensor',
    step: '01',
    label: 'River Probe',
    summary: 'Continuous water level sensing',
    detail: 'Calibrated conductive/ultrasonic water level probes mounted along riverbanks detect rapid rises during heavy Mulanje rains before overflow occurs.'
  },
  {
    id: 'mcu',
    step: '02',
    label: 'Alert Logic Unit',
    summary: 'Real-time threshold evaluation',
    detail: 'Microcontroller reads multi-point sensor states on battery backup power and verifies dangerous rising patterns to avoid false alarms.'
  },
  {
    id: 'local',
    step: '03',
    label: 'Siren & LED Array',
    summary: 'Immediate street warning',
    detail: 'Fires an audible high-decibel community siren paired with high-intensity flashing red LEDs visible through heavy night rain.'
  },
  {
    id: 'remote',
    step: '04',
    label: 'SMS & App Dispatch',
    summary: 'Instant phone notifications',
    detail: 'Simultaneously dispatches automated SMS broadcasts to local leaders and triggers loud audio warnings inside the companion web/mobile app.'
  }
];

export function InteractiveFloodSchematic() {
  const [activeId, setActiveId] = useState<TelemetryNode['id']>('sensor');
  const current = TELEMETRY_NODES.find(n => n.id === activeId) || TELEMETRY_NODES[0];

  return (
    <div className="studio-surface rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="font-mono text-xs text-[#F2B705] mb-1">Interactive Hardware Architecture</p>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
            How the 4-Way Flood Alert Pipeline Responds
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-gray-400 max-w-md">
          Select any hardware stage below to inspect how field electronics coordinate with mobile software.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
        {/* Interactive Vector Circuit Flow */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {TELEMETRY_NODES.map((node) => {
              const isSelected = node.id === activeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveId(node.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer min-h-[44px] ${
                    isSelected
                      ? 'bg-[#F2B705] text-black border-[#F2B705]'
                      : 'bg-[#090A0C] text-gray-200 border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className={`font-mono text-[11px] block mb-1 ${isSelected ? 'text-black/70 font-bold' : 'text-gray-500'}`}>
                    {node.step}
                  </span>
                  <span className="font-display text-sm font-bold block whitespace-nowrap truncate">
                    {node.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-[#090A0C] border border-white/10 rounded-xl p-4 sm:p-5 overflow-hidden">
            <svg viewBox="0 0 640 160" className="w-full h-auto" role="img" aria-label="4-Way Flood Alert hardware schematic">
              {/* Connecting Signal Trace */}
              <line x1="85" y1="80" x2="235" y2="80" stroke={activeId === 'sensor' || activeId === 'mcu' ? '#F2B705' : '#2D323E'} strokeWidth="2.5" strokeDasharray="6 4" />
              <line x1="255" y1="80" x2="405" y2="80" stroke={activeId === 'mcu' || activeId === 'local' ? '#F2B705' : '#2D323E'} strokeWidth="2.5" strokeDasharray="6 4" />
              <line x1="425" y1="80" x2="555" y2="80" stroke={activeId === 'local' || activeId === 'remote' ? '#F2B705' : '#2D323E'} strokeWidth="2.5" strokeDasharray="6 4" />

              {/* Node 1: Sensor Probe */}
              <g onClick={() => setActiveId('sensor')} className="cursor-pointer">
                <rect x="20" y="42" width="120" height="76" rx="10" fill={activeId === 'sensor' ? '#1A170B' : '#111318'} stroke={activeId === 'sensor' ? '#F2B705' : '#2E323D'} strokeWidth="2" />
                <path d="M52 68C60 60 68 76 76 68C84 60 92 76 100 68" stroke="#38BDF8" strokeWidth="2" fill="none" strokeLinecap="round" />
                <path d="M52 80C60 72 68 88 76 80C84 72 92 88 100 80" stroke="#F2B705" strokeWidth="2" fill="none" strokeLinecap="round" />
                <text x="80" y="104" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontFamily="monospace">WATER PROBE</text>
              </g>

              {/* Node 2: Microcontroller */}
              <g onClick={() => setActiveId('mcu')} className="cursor-pointer">
                <rect x="180" y="42" width="120" height="76" rx="10" fill={activeId === 'mcu' ? '#1A170B' : '#111318'} stroke={activeId === 'mcu' ? '#F2B705' : '#2E323D'} strokeWidth="2" />
                <rect x="226" y="56" width="28" height="24" rx="4" stroke="#F2B705" strokeWidth="1.75" fill="none" />
                <rect x="234" y="63" width="12" height="10" rx="1.5" fill="#F2B705" />
                <text x="240" y="104" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontFamily="monospace">MCU LOGIC</text>
              </g>

              {/* Node 3: Siren & LEDs */}
              <g onClick={() => setActiveId('local')} className="cursor-pointer">
                <rect x="340" y="42" width="120" height="76" rx="10" fill={activeId === 'local' ? '#1A170B' : '#111318'} stroke={activeId === 'local' ? '#F2B705' : '#2E323D'} strokeWidth="2" />
                <polygon points="386,74 398,64 398,84" fill="#F2B705" />
                <path d="M406 65C411 70 411 78 406 83M413 60C421 68 421 80 413 88" stroke="#EF4444" strokeWidth="2" fill="none" strokeLinecap="round" />
                <text x="400" y="104" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontFamily="monospace">SIREN + LEDS</text>
              </g>

              {/* Node 4: SMS & App */}
              <g onClick={() => setActiveId('remote')} className="cursor-pointer">
                <rect x="500" y="42" width="120" height="76" rx="10" fill={activeId === 'remote' ? '#1A170B' : '#111318'} stroke={activeId === 'remote' ? '#F2B705' : '#2E323D'} strokeWidth="2" />
                <rect x="546" y="54" width="28" height="34" rx="4" stroke="#10B981" strokeWidth="1.75" fill="none" />
                <path d="M553 67H567M553 73H562" stroke="#F2B705" strokeWidth="1.75" strokeLinecap="round" />
                <text x="560" y="104" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontFamily="monospace">SMS + APP</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Active Stage Readout */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-3 bg-[#090A0C] border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between text-xs font-mono text-gray-400">
            <span>Stage {current.step}</span>
            <span className="text-[#F2B705]">{current.summary}</span>
          </div>
          <h4 className="font-display text-xl font-bold text-white">{current.label}</h4>
          <p className="text-sm text-gray-300 leading-relaxed">{current.detail}</p>
        </div>
      </div>
    </div>
  );
}
