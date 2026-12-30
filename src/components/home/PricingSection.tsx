import { BASE_PRICES, FIRST_SESSION_DISCOUNT, SOLIDARITY_DISCOUNT } from "../../config/pricing";
import { motion } from "framer-motion";
import { CommitmentSection } from "../pricing/CommitmentSection";
import { CTASection } from "../pricing/CTASection";
import { PaymentInfo } from "../pricing/PaymentInfo";
import { PriceCard } from "../pricing/PriceCard";
import { useMotionVariants } from "../../hooks/useMotionVariants";

const PricingSection = () => {
  const { fadeInUp } = useMotionVariants();

  const prices = [
    {
      title: "Thérapie Individuelle",
      priceDetails: [
        { price: `${BASE_PRICES.individual[60]}€`, duration: "60 minutes" },
        { price: `${BASE_PRICES.individual[90]}€`, duration: "90 minutes" },
      ],
      features: [
        "Suivi personnalisé",
        "Séance en cabinet",
        "Téléconsultation",
        `1<sup>re</sup> séance => -${FIRST_SESSION_DISCOUNT}€`,
      ],
    },
    {
      title: "Thérapie conjugale",
      priceDetails: [
        { price: `${BASE_PRICES.couple[60]}€`, duration: "60 minutes" },
        { price: `${BASE_PRICES.couple[90]}€`, duration: "90 minutes" },
      ],
      features: [
        "Médiation relationnelle",
        "Séance en cabinet",
        "Téléconsultation",
        `1<sup>re</sup> séance => -${FIRST_SESSION_DISCOUNT}€`,
      ],
    },
    {
      title: "Thérapie familiale",
      priceDetails: [
        { price: `${BASE_PRICES.family[60]}€`, duration: "60 minutes" },
        { price: `${BASE_PRICES.family[90]}€`, duration: "90 minutes" },
      ],
      features: [
        "Suivi personnalisé",
        "Médiation relationnelle",
        "Séance en cabinet",
        `1<sup>re</sup> séance => -${FIRST_SESSION_DISCOUNT}€`,
      ],
    },
    {
      title: "Tarifs solidaires",
      priceDetails: [{ price: `-${SOLIDARITY_DISCOUNT}€`, duration: "séance" }],
      duration: "5 x 50 minutes",
      features: [
        "RSA / ASS / Etudiant",
        "Avec justificatif",
        "Séance en cabinet",
        "Téléconsultation",
      ],
    },
  ];

  return (
    <div className="py-8 md:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div {...fadeInUp()} className="text-center mb-8">
          <h2 className="section-title">Tarifs des Consultations</h2>
          <p className="section-subtitle">
            Des tarifs transparents adaptés à vos besoins
          </p>
        </motion.div>

        <div className="grid xl:grid-cols-4 sm:grid-cols-2 gap-6 md:gap-8">
          {prices.map((price, index) => (
            <PriceCard key={index} {...price} index={index} />
          ))}
        </div>

        <PaymentInfo />
        <CommitmentSection />
        <CTASection />
      </div>
    </div>
  );
};

export default PricingSection;
