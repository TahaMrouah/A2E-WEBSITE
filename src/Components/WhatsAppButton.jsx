
import React from "react";
import { FaWhatsapp } from "react-icons/fa";
import "../Style/whatsappButton.css";

const PHONE = "212648590094";

const WhatsAppButton = ({ property }) => {
  const message = property
    ? `Bonjour A2E Immobilier,

Je suis intéressé(e) par ${property.title}.
Référence : ${property.reference || "Non renseignée"}.

Je souhaiterais obtenir davantage d'informations et organiser une visite.

Merci.`
    : `Bonjour A2E Immobilier,

Je souhaite obtenir davantage d'informations concernant vos biens immobiliers.

Merci.`;

  const whatsappUrl =
    `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      className="whatsapp-float"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter A2E Immobilier sur WhatsApp"
    >
      <FaWhatsapp className="whatsapp-icon" />
      <span className="whatsapp-tooltip">
        Contactez-nous sur WhatsApp
      </span>
    </a>
  );
};

export default WhatsAppButton;
