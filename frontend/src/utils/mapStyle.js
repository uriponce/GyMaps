// Custom dark map style for Google Maps. Matches the app palette.

export const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0b0d12' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8b93a7' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b0d12' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#20242f' }] },
  { featureType: 'administrative.country', elementType: 'labels.text.fill', stylers: [{ color: '#b5bccc' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#cdd3e0' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#11241b' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#2e6a4a' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#181c26' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0b0d12' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#8b93a7' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2a2f3c' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#3a4050' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#070a14' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3a4050' }] },
];
