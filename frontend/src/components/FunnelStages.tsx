import { Box, Typography } from '@mui/material';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';

export interface FunnelStage {
  id: string;
  label: string;
  count: number;
  bgColor: string;
  activeBgColor: string;
  textColor: string;
}

interface FunnelStagesProps {
  stages: FunnelStage[];
  activeIndex: number;
  onChange: (index: number) => void;
}

function getClipPath(isFirst: boolean, isLast: boolean): string {
  const arrow = 14;
  if (isFirst && isLast) {
    return 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
  }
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
    <Box
      sx={{
        display: 'flex',
        width: '100%',
        minHeight: 72,
        mb: 3,
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 4 },
      }}
    >
      {stages.map((stage, index) => {
        const isActive = index === activeIndex;
        const isFirst = index === 0;
        const isLast = index === stages.length - 1;

        return (
          <Box
            key={stage.id}
            component="button"
            type="button"
            onClick={() => onChange(index)}
            aria-pressed={isActive}
            aria-label={`${stage.label}, ${stage.count} items`}
            sx={{
              flex: 1,
              minWidth: { xs: 140, sm: 160 },
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
              pl: isFirst ? 2 : 2.5,
              pr: isLast ? 2 : 2.5,
              py: 1.5,
              ml: isFirst ? 0 : '-6px',
              bgcolor: isActive ? stage.activeBgColor : stage.bgColor,
              color: stage.textColor,
              clipPath: getClipPath(isFirst, isLast),
              transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
              boxShadow: isActive ? 'inset 0 -3px 0 0 currentColor' : 'none',
              opacity: isActive ? 1 : 0.92,
              '&:hover': {
                bgcolor: stage.activeBgColor,
                opacity: 1,
              },
              '&:focus-visible': {
                outline: '2px solid',
                outlineColor: stage.textColor,
                outlineOffset: 2,
              },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <LocalOfferOutlinedIcon sx={{ fontSize: 14, opacity: 0.8 }} />
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  letterSpacing: 0.5,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  lineHeight: 1.2,
                }}
              >
                {stage.label}
              </Typography>
            </Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700, lineHeight: 1, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}
            >
              {stage.count}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

export const OPERATIONS_FUNNEL_STAGES: Omit<FunnelStage, 'count'>[] = [
  {
    id: 'sales',
    label: 'Sales',
    bgColor: '#e3f2fd',
    activeBgColor: '#bbdefb',
    textColor: '#1565c0',
  },
  {
    id: 'sanction',
    label: 'Sanction',
    bgColor: '#eceff1',
    activeBgColor: '#cfd8dc',
    textColor: '#37474f',
  },
  {
    id: 'disbursement',
    label: 'Disbursement',
    bgColor: '#fff3e0',
    activeBgColor: '#ffe0b2',
    textColor: '#e65100',
  },
  {
    id: 'collection',
    label: 'Collection',
    bgColor: '#e8f5e9',
    activeBgColor: '#c8e6c9',
    textColor: '#2e7d32',
  },
];
