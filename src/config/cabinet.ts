export const CABINET = {
  name: 'Cabinet EnCorps',
  building: 'Castel Med Park',
  street: '1 allée des Meulières',
  postalCode: '34170',
  city: 'Castelnau-le-Lez',
  access: 'Tramway ligne 2, arrêt Georges-Pompidou. Parking gratuit à proximité.',
};

const CABINET_POSTAL_LOCATION = `${CABINET.street}, ${CABINET.postalCode} ${CABINET.city}`;
export const CABINET_ADDRESS = `${CABINET.name}, ${CABINET.building}, ${CABINET_POSTAL_LOCATION}`;
export const CABINET_MAP_QUERY = encodeURIComponent(CABINET_POSTAL_LOCATION);
export const CABINET_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${CABINET_MAP_QUERY}`;
