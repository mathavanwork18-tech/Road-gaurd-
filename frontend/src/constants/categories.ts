import { ViolationCategory, HazardCategory } from '../types';

export const VIOLATION_CATEGORIES: { id: ViolationCategory; label: string; icon: string; severity: 'Low' | 'Medium' | 'High' | 'Critical' }[] = [
  { id: 'Wrong-side driving', label: 'Wrong-side driving', icon: 'AlertTriangle', severity: 'High' },
  { id: 'Signal jumping', label: 'Signal jumping', icon: 'TrafficCone', severity: 'High' },
  { id: 'Rash or dangerous driving', label: 'Rash or dangerous driving', icon: 'Flame', severity: 'Critical' },
  { id: 'Helmet violation', label: 'Helmet violation', icon: 'ShieldAlert', severity: 'Medium' },
  { id: 'Seat belt violation', label: 'Seat belt violation', icon: 'Shield', severity: 'Medium' },
  { id: 'Wrong parking', label: 'Wrong parking', icon: 'ParkingSquare', severity: 'Low' },
  { id: 'Mobile phone usage while driving', label: 'Mobile phone usage', icon: 'PhoneOff', severity: 'High' },
  { id: 'Overloading', label: 'Overloading vehicle', icon: 'Truck', severity: 'Medium' },
  { id: 'Blocking public roads', label: 'Blocking public roads', icon: 'Ban', severity: 'Medium' },
  { id: 'Other traffic violations', label: 'Other violation', icon: 'HelpCircle', severity: 'Low' },
];

export const HAZARD_CATEGORIES: { id: HazardCategory; label: string; icon: string; urgency: 'Low' | 'Medium' | 'High' | 'Critical' }[] = [
  { id: 'Potholes', label: 'Potholes', icon: 'Hole', urgency: 'High' },
  { id: 'Damaged roads', label: 'Damaged roads', icon: 'Hammer', urgency: 'High' },
  { id: 'Broken streetlights', label: 'Broken streetlights', icon: 'LightbulbOff', urgency: 'Medium' },
  { id: 'Waterlogging', label: 'Waterlogging', icon: 'Waves', urgency: 'High' },
  { id: 'Open manholes', label: 'Open manholes', icon: 'CircleAlert', urgency: 'Critical' },
  { id: 'Fallen trees', label: 'Fallen trees or branches', icon: 'Trees', urgency: 'High' },
  { id: 'Road obstructions', label: 'Road obstructions', icon: 'Construction', urgency: 'Medium' },
  { id: 'Missing traffic signs', label: 'Missing traffic signs', icon: 'Signpost', urgency: 'Low' },
  { id: 'Damaged traffic signals', label: 'Damaged traffic signals', icon: 'ZapOff', urgency: 'Critical' },
  { id: 'Other road hazards', label: 'Other hazard', icon: 'AlertOctagon', urgency: 'Low' },
];
