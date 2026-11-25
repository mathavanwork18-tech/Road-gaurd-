export interface MapCoordinate {
  lat: number;
  lng: number;
}

export interface MapMarkerItem {
  id: string;
  category: string;
  location: string;
  coordinates: MapCoordinate;
  status: string;
  severity?: string;
  date?: string;
  description?: string;
  photo?: string;
  type?: 'hazard' | 'user' | 'selected';
}

export interface MapViewProps {
  center?: MapCoordinate;
  zoom?: number;
  markers?: MapMarkerItem[];
  selectedMarkerId?: string | null;
  onMarkerClick?: (marker: MapMarkerItem) => void;
  interactivePinPlacement?: boolean;
  onPinPlaced?: (coords: MapCoordinate, address?: string) => void;
  userLocation?: MapCoordinate | null;
  userAccuracy?: number | null;
  className?: string;
}
