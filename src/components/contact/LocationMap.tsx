import { CABINET, CABINET_ADDRESS, CABINET_MAP_QUERY } from '../../config/cabinet';

export const LocationMap = () => {
  const src = `https://www.google.com/maps?q=${CABINET_MAP_QUERY}&z=15&output=embed`;
  return (
    <div>
      <h2 className="text-2xl font-serif font-semibold text-sage-800 mb-6">
        Cabinet
      </h2>
      <p className="text-sage-600 mb-4">
        Consultations les mercredis et jeudis sur rendez-vous. {CABINET.access}
      </p>
      <div className="aspect-w-16 aspect-h-9">
        <iframe
          src={src}
          className="w-full h-[300px] rounded-lg"
          loading="lazy"
          title={`Localisation du cabinet — ${CABINET_ADDRESS}`}
        ></iframe>
      </div>
    </div>
  );
};
