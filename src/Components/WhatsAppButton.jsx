
import React from "react";
import "../Style/whatsappButton.css";

const PHONE = "212648590094";

const WhatsAppButton = ({ property }) => {
  const message = property
    ? `Bonjour A2E Immobilier,

Je suis intéressé(e) par votre bien :
${property.title}
Référence : ${property.reference || "Non renseignée"}

Je souhaiterais obtenir davantage d'informations et connaître les disponibilités pour une visite.

Merci.`
    : `Bonjour A2E Immobilier,

Je souhaite obtenir davantage d'informations concernant vos biens immobiliers proposés à la vente.

Pourriez-vous me renseigner ?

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
      onClick={() => {
        // Track the click, not a confirmed message
        if (window.gtag) {
          window.gtag("event", "whatsapp_click");
        }
      }}
    >
      <i className="fab fa-whatsapp"></i>
      <span>Contactez-nous</span>
    </a>
  );
};

export default WhatsAppButton;
