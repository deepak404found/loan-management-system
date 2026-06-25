import { cn } from '@/lib/cn';

interface StepperProps {
  steps: string[];
  activeStep: number;
  className?: string;
}

export function Stepper({ steps, activeStep, className }: StepperProps) {
  return (
    <div className={cn('mb-8', className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        {steps.map((label, index) => {
          const done = index < activeStep;
          const active = index === activeStep;
          const upcoming = index > activeStep;

          return (
            <div key={label} className="flex flex-1 items-center gap-3 sm:flex-col sm:gap-2 sm:text-center">
              <div className="flex items-center gap-3 sm:flex-col sm:gap-2">
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4',
                    done && 'bg-emerald-600 text-white ring-emerald-100',
                    active && !done && 'bg-blue-600 text-white ring-blue-100',
                    upcoming && 'bg-white text-slate-500 ring-slate-100 border-2 border-slate-200',
                  )}
                >
                  {done ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={cn(
                    'text-sm font-medium',
                    active && 'text-blue-700',
                    done && 'text-emerald-700',
                    upcoming && 'text-slate-500',
                  )}
                >
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'hidden h-0.5 flex-1 sm:block',
                    done ? 'bg-emerald-400' : 'bg-slate-200',
                  )}
                  aria-hidden
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
