'use client';

import { cn } from '@/lib/cn';

export interface FunnelStage {
  id: string;
  label: string;
  count: number;
  bgColor: string;
  activeBgColor: string;
  textColor: string;
  subtitle?: string;
}

interface FunnelStagesProps {
  stages: FunnelStage[];
  activeIndex: number;
  onChange: (index: number) => void;
}

function getClipPath(isFirst: boolean, isLast: boolean): string {
  const arrow = 14;
  if (isFirst && isLast) return 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
  if (isFirst) {
    return `polygon(0 0, calc(100% - ${arrow}px) 0, 100% 50%, calc(100% - ${arrow}px) 100%, 0 100%)`;
  }
  if (isLast) {
    return `polygon(0 0, 100% 0, 100% 100%, 0 100%, ${arrow}px 50%)`;
  }
  return `polygon(0 0, calc(100% - ${arrow}px) 0, 100% 50%, calc(100% - ${arrow}px) 100%, 0 100%, ${arrow}px 50%)`;
}

export function FunnelStages({ stages, activeIndex, onChange }: FunnelStagesProps) {
  return (
    <div className="mb-6 flex w-full min-h-[72px] overflow-x-auto">
      {stages.map((stage, index) => {
        const isActive = index === activeIndex;
        const isFirst = index === 0;
        const isLast = index === stages.length - 1;

        return (
          <button
            key={stage.id}
            type="button"
            onClick={() => onChange(index)}
            aria-pressed={isActive}
            aria-label={`${stage.label}, ${stage.count} items`}
            className={cn(
              'flex-1 min-w-[140px] border-none cursor-pointer text-left py-3 pl-4 pr-4 transition',
              !isFirst && '-ml-1.5',
              isActive && 'shadow-[inset_0_-3px_0_0_currentColor] opacity-100',
              !isActive && 'opacity-90 hover:opacity-100',
            )}
            style={{
              backgroundColor: isActive ? stage.activeBgColor : stage.bgColor,
              color: stage.textColor,
              clipPath: getClipPath(isFirst, isLast),
            }}
          >
            <div className="mb-1 flex items-center gap-1">
              <svg className="h-3.5 w-3.5 opacity-80" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v1H5V4zM3 7h14v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
              </svg>
              <span className="text-[0.65rem] font-bold uppercase tracking-wide">{stage.label}</span>
            </div>
            {stage.subtitle ? (
              <p className="mb-0.5 text-[0.6rem] font-medium uppercase tracking-wide opacity-75">{stage.subtitle}</p>
            ) : null}
            <p className="text-xl font-bold sm:text-2xl">{stage.count}</p>
          </button>
        );
      })}
    </div>
  );
}

export const OPERATIONS_FUNNEL_STAGES: Omit<FunnelStage, 'count'>[] = [
  { id: 'sales', label: 'Sales', bgColor: '#e3f2fd', activeBgColor: '#bbdefb', textColor: '#1565c0' },
  { id: 'sanction', label: 'Sanction', bgColor: '#eceff1', activeBgColor: '#cfd8dc', textColor: '#37474f' },
  { id: 'disbursement', label: 'Disbursement', bgColor: '#fff3e0', activeBgColor: '#ffe0b2', textColor: '#e65100' },
  { id: 'collection', label: 'Collection', bgColor: '#e8f5e9', activeBgColor: '#c8e6c9', textColor: '#2e7d32' },
];

export const BORROWER_FUNNEL_STAGES: Omit<FunnelStage, 'count'>[] = [
  { id: 'registered', label: 'Registered', bgColor: '#ede7f6', activeBgColor: '#d1c4e9', textColor: '#4527a0' },
  { id: 'applied', label: 'Applied', bgColor: '#e3f2fd', activeBgColor: '#bbdefb', textColor: '#1565c0' },
  { id: 'sanctioned', label: 'Sanctioned', bgColor: '#e0f2f1', activeBgColor: '#b2dfdb', textColor: '#00695c' },
  { id: 'disbursed', label: 'Disbursed', bgColor: '#fff3e0', activeBgColor: '#ffe0b2', textColor: '#e65100' },
  { id: 'closed', label: 'Closed', bgColor: '#e8f5e9', activeBgColor: '#c8e6c9', textColor: '#2e7d32' },
];
