import { Instagram } from "lucide-react";
import { CABINET_ADDRESS } from './cabinet';

export { CABINET_MAP_URL } from './cabinet';

export const SITE_URL = "https://omf-therapie.fr";
export const OWNER_IMAGE = `${SITE_URL}/assets/about/oriane-montabonnet-1.webp`;
export const GBP_PROFILE_URL = "https://share.google/mt9nTqAMN3F713joZ";

export const COMPANY_NAME = "Oriane Montabonnet";
export const COMPANY_DESCRIPTION =
  "Psychopraticienne TCCE à Castelnau-le-Lez, Oriane Montabonnet vous accompagne en thérapie individuelle, de couple, familiale et dans la gestion de l'anxiété et des troubles alimentaires.";

export const SOCIAL_LINKS = [
  {
    name: "Instagram",
    label: "@omf.therapie",
    url: "https://www.instagram.com/omf.therapie",
    ariaLabel: "Suivez-moi sur Instagram",
    icon: Instagram,
  },
];

export const CONTACT_INFO = {
  phone: "06 50 33 18 53",
  phoneE164: "+33650331853",
  email: "contact@omf-therapie.fr",
  address: CABINET_ADDRESS,
};

export const BUSINESS_HOURS = {
  days: "Lundi - Vendredi",
  hours: [
    { start: "8h", end: "12h" },
    { start: "14h", end: "19h" },
  ],
};
