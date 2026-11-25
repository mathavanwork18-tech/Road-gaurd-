import L from 'leaflet';

// Brand colors
const NAVY = '#102A46';
const ORANGE = '#F58220';
const GREEN = '#078A32';
const RED = '#D92D20';

export const createHazardDivIcon = (category: string, isSelected = false) => {
  const cat = category.toLowerCase();
  let bg = ORANGE;
  let iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;

  if (cat.includes('pothole') || cat.includes('damaged')) {
    bg = '#D97706'; // Amber/Dark Orange
  } else if (cat.includes('water') || cat.includes('flood')) {
    bg = '#0284C7'; // Blue
    iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
  } else if (cat.includes('light') || cat.includes('lamp')) {
    bg = '#EAB308'; // Yellow
    iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  } else if (cat.includes('signal') || cat.includes('traffic')) {
    bg = RED;
  }

  const pulseClass = isSelected ? 'ring-4 ring-[#102A46] scale-110' : 'hover:scale-110';

  const html = `
    <div style="transform: translate(-50%, -100%);">
      <div style="background-color: ${bg}; width: 34px; height: 34px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.25); border: 2.5px solid white;" class="transition-all duration-200 ${pulseClass}">
        <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center;">
          ${iconSvg}
        </div>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-hazard-marker',
    html,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  });
};

export const createUserLocationIcon = () => {
  const html = `
    <div style="transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; width: 28px; height: 28px;">
      <div style="position: absolute; width: 24px; height: 24px; border-radius: 50%; background-color: #0284C7; opacity: 0.35;" class="animate-ping"></div>
      <div style="width: 14px; height: 14px; border-radius: 50%; background-color: #0284C7; border: 2.5px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-user-marker',
    html,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

export const createManualPinIcon = () => {
  const html = `
    <div style="transform: translate(-50%, -100%);">
      <div style="background-color: ${NAVY}; width: 36px; height: 36px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(16,42,70,0.4); border: 2.5px solid white;" class="animate-bounce">
        <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-pin-marker',
    html,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
};
