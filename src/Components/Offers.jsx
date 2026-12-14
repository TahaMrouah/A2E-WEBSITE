import * as React from "react";

import Card from "@mui/material/Card";
import "../Style/cards.css";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

import { Link } from "react-router-dom";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import {
  FaArrowRight,
  FaBed,
  FaBath,
  FaRulerCombined,
  FaMapMarkerAlt,
} from "react-icons/fa";

import useProperties from "../hooks/useProperties";
import { resolvePropertyImage } from "../Data/propertyImage";

function OffersTitle() {
  return (
    <div className="offers-title">
      <h6>Nos Offres</h6>
      <h1>Des biens d'exception sélectionnés pour vous</h1>
    </div>
  );
}

export default function RecipeReviewCard() {
  const { properties, loading, error } = useProperties();

  if (loading) {
    return (
      <>
        <OffersTitle />
        <section className="cards property-grid" id="offres">
          <p className="properties-message">Chargement des propriétés...</p>
        </section>
      </>
    );
  }

  if (error) {
    return (
      <>
        <OffersTitle />
        <section className="cards property-grid" id="offres">
          <p className="properties-message">
            Impossible de charger les propriétés.
          </p>
        </section>
      </>
    );
  }

  return (
    <>
      <section className="property-category-links">
        <div className="property-category-links__intro">
          <span className="offers-kicker">NOS CATÉGORIES</span>
          <h2>Quel bien recherchez-vous ?</h2>
          <p>
            Découvrez notre sélection immobilière à Casablanca et ses environs.
          </p>
        </div>

        <div className="property-category-links__grid">
          <Link className="property-category-card" to="/properties/villas-a-vendre">
            <span>01</span>
            <h3>Villas à vendre</h3>
            <p>Découvrez nos villas et propriétés de standing.</p>
            <span className="property-category-card__link">
              Découvrir les villas →
            </span>
          </Link>

          <Link
            className="property-category-card"
            to="/properties/appartements-a-vendre"
          >
            <span>02</span>
            <h3>Appartements à vendre</h3>
            <p>Trouvez un appartement adapté à votre projet.</p>
            <span className="property-category-card__link">
              Découvrir les appartements →
            </span>
          </Link>

          <Link
            className="property-category-card"
            to="/bureaux-a-vendre-casablanca"
          >
            <span>03</span>
            <h3>Bureaux à vendre</h3>
            <p>Explorez nos opportunités immobilières professionnelles.</p>
            <span className="property-category-card__link">
              Découvrir les bureaux →
            </span>
          </Link>

          <Link
            className="property-category-card"
            to="/locaux-commerciaux-a-vendre-casablanca"
          >
            <span>04</span>
            <h3>Locaux commerciaux</h3>
            <p>Découvrez des espaces dédiés à votre activité commerciale.</p>
            <span className="property-category-card__link">
              Découvrir les locaux →
            </span>
          </Link>
        </div>
      </section>

      <OffersTitle />

      <section className="cards property-grid" id="offres">
        {properties.map((card) => {
          const images = Array.isArray(card.images) ? card.images : [];
          const formattedPrice =
            card.price !== undefined && card.price !== null && card.price !== ""
              ? `${Number(card.price).toLocaleString("fr-FR")} MAD`
              : "Prix sur demande";

          return (
            <Card key={card._id} className="card property-card">
              <div className="card-image">
                <Swiper
                  modules={[Navigation, Pagination, Autoplay]}
                  navigation
                  pagination={{ clickable: true }}
                  autoplay={{
                    delay: 5000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }}
                  loop={images.length > 1}
                  speed={700}
                  className="villa-carousel"
                >
                  {images.length > 0 ? (
                    images.map((image, index) => (
                      <SwiperSlide key={`${card._id}-image-${index}`}>
                        <img
                          src={resolvePropertyImage(image)}
                          alt={`${card.title || "Propriété"} - photo ${index + 1}`}
                          loading="lazy"
                        />
                      </SwiperSlide>
                    ))
                  ) : (
                    <SwiperSlide>
                      <div className="no-image">Image non disponible</div>
                    </SwiperSlide>
                  )}
                </Swiper>

                <div className="offer-badge">{card.status || "À VENDRE"}</div>
                {card.type && <div className="offer-type">{card.type}</div>}
                <div className="offer-price">{formattedPrice}</div>
              </div>

              <div className="card-content">
                {(card.location || card.subheader) && (
                  <div className="offer-location">
                    <FaMapMarkerAlt aria-hidden="true" />
                    <span>{card.location || card.subheader}</span>
                  </div>
                )}

                <h3 className="offer-title">{card.title}</h3>

                <p className="description">
                  {card.description ||
                    "Découvrez cette propriété proposée par A2E Immobilier."}
                </p>

                <div className="offer-features">
                  {card.surface !== undefined && card.surface !== null && (
                    <div className="feature">
                      <FaRulerCombined aria-hidden="true" />
                      <span>{card.surface} m²</span>
                    </div>
                  )}

                  {card.bedrooms !== undefined && card.bedrooms !== null && (
                    <div className="feature">
                      <FaBed aria-hidden="true" />
                      <span>{card.bedrooms} ch.</span>
                    </div>
                  )}

                  {card.bathrooms !== undefined && card.bathrooms !== null && (
                    <div className="feature">
                      <FaBath aria-hidden="true" />
                      <span>{card.bathrooms} sdb</span>
                    </div>
                  )}
                </div>

                {Array.isArray(card.features) && card.features.length > 0 && (
                  <div className="offer-tags">
                    {card.features.slice(0, 2).map((feature, index) => (
                      <span key={`${card._id}-feature-${index}`}>{feature}</span>
                    ))}
                  </div>
                )}

                <div className="card-footer">
                  <Link
                    to={`/properties/${card._id}`}
                    className="offer-button"
                    aria-label={`Voir les détails de ${card.title || "cette propriété"}`}
                  >
                    <span className="action-text">Voir les détails</span>
                    <span className="action-arrow">
                      <FaArrowRight aria-hidden="true" />
                    </span>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}

        {properties.length === 0 && (
          <p className="properties-message">
            Aucune propriété n'est disponible pour le moment.
          </p>
        )}
      </section>

      <div className="offers-more-wrapper">
        <Link to="/properties" className="offers-more-button">
          Toutes les offres
          <span>→</span>
        </Link>
      </div>
    </>
  );
}
