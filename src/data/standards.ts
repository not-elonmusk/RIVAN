import type { StandardId } from '@/lib/types';

// Minimal lookup: StandardId → human-readable code.
// Full Standard objects (title, scope) are deferred — not needed
// by phases 4–11. Add fields here only when a section actually
// renders them.
export const standardCode: Record<StandardId, string> = {
  'bs-7671':            'BS 7671:2018+A3:2024',
  'bs-en-iec-62548':    'BS IEC 62548-1:2023',
  'bs-en-50618':        'BS EN 50618',
  'bs-en-62446-1':      'BS EN 62446-1',
  'bs-en-60269-6':      'BS EN 60269-6',
  'bs-en-60947-1':      'BS EN 60947-1',
  'bs-en-60947-2':      'BS EN 60947-2',
  'bs-en-60947-3':      'BS EN 60947-3',
  'bs-en-60947-4-1':    'BS EN 60947-4-1',
  'bs-en-iec-61439-1':  'BS EN IEC 61439-1',
  'bs-en-iec-61439-2':  'BS EN IEC 61439-2',
  'bs-en-50539-11':     'BS EN 50539-11',
  'bs-en-61643-31':     'BS EN 61643-31',
  'bs-en-62305':        'BS EN 62305',
  'bs-en-61557-8':      'BS EN 61557-8',
  'bs-en-61557-9':      'BS EN 61557-9',
  'bs-en-iec-62109-1':  'BS EN IEC 62109-1',
  'bs-en-iec-62109-2':  'BS EN IEC 62109-2',
  'bs-en-iec-62477-1':  'BS EN IEC 62477-1',
  'bs-en-61000-6-2':    'BS EN 61000-6-2',
  'bs-en-61000-6-4':    'BS EN 61000-6-4',
  'bs-en-60204-1':      'BS EN 60204-1',
  'bs-en-iso-13849-1':  'BS EN ISO 13849-1',
  'bs-en-iec-62061':    'BS EN IEC 62061',
  'eaw-1989':           'Electricity at Work Regs 1989',
  'smsr-2008':          'Supply of Machinery (Safety) Regs 2008',
  'dsear-2002':         'DSEAR 2002',
};
