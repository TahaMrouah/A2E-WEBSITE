
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaHome,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaRulerCombined,
  FaBed,
  FaBath,
  FaArrowLeft,
  FaGripVertical,
  FaThumbtack,
} from "react-icons/fa";

import useProperties from "../hooks/useProperties";

import {
  deleteProperty,
  updatePropertyRanking,
} from "../Data/propertyApi";

import { resolvePropertyImage } from "../Data/propertyImage";

import "../Style/Admin/properties.css";

function Properties() {
  const {
    properties,
    loading,
    error,
    refreshProperties,
  } = useProperties();

  const [orderedProperties, setOrderedProperties] = useState([]);
  const [draggedId, setDraggedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [savingRanking, setSavingRanking] = useState(false);
  const [rankingError, setRankingError] = useState("");

  // ========================================
  // SYNC PROPERTIES FROM DATABASE
  // ========================================

  useEffect(() => {
    setOrderedProperties(properties);
  }, [properties]);

  // ========================================
  // SAVE COMPLETE RANKING
  // ========================================

  const saveRanking = async (nextProperties) => {
    const previousProperties = orderedProperties;

    const pinnedIds = nextProperties
      .filter((property) => property.isPinned)
      .map((property) => property._id);

    const unpinnedIds = nextProperties
      .filter((property) => !property.isPinned)
      .map((property) => property._id);

    try {
      setSavingRanking(true);
      setRankingError("");

      // Optimistic UI update
      setOrderedProperties(nextProperties);

      const savedProperties = await updatePropertyRanking({
        pinnedIds,
        unpinnedIds,
      });

      setOrderedProperties(savedProperties);

    } catch (saveError) {
      console.error("Ranking update error:", saveError);

      // Restore previous order if saving fails
      setOrderedProperties(previousProperties);

      setRankingError(
        saveError.message || "Impossible d'enregistrer le classement."
      );

    } finally {
      setSavingRanking(false);
      setDraggedId(null);
    }
  };

  // ========================================
  // PIN / UNPIN PROPERTY
  // ========================================

  const handlePinToggle = async (propertyId) => {
    if (savingRanking) return;

    const next = [...orderedProperties];

    const index = next.findIndex(
      (property) => property._id === propertyId
    );

    if (index === -1) return;

    const [property] = next.splice(index, 1);

    property.isPinned = !property.isPinned;

    if (property.isPinned) {
      // Put newly pinned property at the top
      const firstUnpinned = next.findIndex(
        (item) => !item.isPinned
      );

      const insertIndex =
        firstUnpinned === -1 ? next.length : firstUnpinned;

      next.splice(insertIndex, 0, property);

    } else {
      // Put unpinned property at the top of normal properties
      const firstUnpinned = next.findIndex(
        (item) => !item.isPinned
      );

      const insertIndex =
        firstUnpinned === -1 ? next.length : firstUnpinned;

      next.splice(insertIndex, 0, property);
    }

    await saveRanking(next);
  };

  // ========================================
  // DRAG START
  // ========================================

  const handleDragStart = (event, propertyId) => {
    if (savingRanking) {
      event.preventDefault();
      return;
    }

    setDraggedId(propertyId);

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", propertyId);
  };

  // ========================================
  // DROP ON ANOTHER PROPERTY
  // ========================================

  const handleDropOnProperty = async (event, targetId) => {
    event.preventDefault();
    event.stopPropagation();

    if (savingRanking) return;

    const sourceId =
      draggedId || event.dataTransfer.getData("text/plain");

    if (!sourceId || sourceId === targetId) {
      setDraggedId(null);
      return;
    }

    const next = [...orderedProperties];

    const sourceIndex = next.findIndex(
      (property) => property._id === sourceId
    );

    if (sourceIndex === -1) return;

    const [movingProperty] = next.splice(sourceIndex, 1);

    const targetIndex = next.findIndex(
      (property) => property._id === targetId
    );

    if (targetIndex === -1) return;

    const targetProperty = next[targetIndex];

    // Moving into the target property's section
    movingProperty.isPinned = Boolean(targetProperty.isPinned);

    next.splice(targetIndex, 0, movingProperty);

    await saveRanking(next);
  };

  // ========================================
  // DROP ON SECTION
  // ========================================

  const handleDropOnSection = async (event, shouldBePinned) => {
    event.preventDefault();

    if (savingRanking) return;

    const sourceId =
      draggedId || event.dataTransfer.getData("text/plain");

    if (!sourceId) return;

    const next = [...orderedProperties];

    const sourceIndex = next.findIndex(
      (property) => property._id === sourceId
    );

    if (sourceIndex === -1) return;

    const [movingProperty] = next.splice(sourceIndex, 1);

    movingProperty.isPinned = shouldBePinned;

    if (shouldBePinned) {
      // Add at the end of the pinned section
      const firstUnpinned = next.findIndex(
        (property) => !property.isPinned
      );

      const insertIndex =
        firstUnpinned === -1 ? next.length : firstUnpinned;

      next.splice(insertIndex, 0, movingProperty);

    } else {
      // Add at the end of the normal section
      next.push(movingProperty);
    }

    await saveRanking(next);
  };

  // ========================================
  // DELETE PROPERTY
  // ========================================

  const handleDelete = async (property) => {
    const confirmed = window.confirm(
      `Êtes-vous sûr de vouloir supprimer "${property.title}" ?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(property._id);

      await deleteProperty(property._id);

      await refreshProperties();

    } catch (deleteError) {
      console.error("Delete property error:", deleteError);

      alert(
        deleteError.message ||
        "Impossible de supprimer cette propriété."
      );

    } finally {
      setDeletingId(null);
    }
  };

  // ========================================
  // FORMAT PRICE
  // ========================================

  const formatPrice = (price) => {
    if (price === undefined || price === null || price === "") {
      return "Prix sur demande";
    }

    return `${Number(price).toLocaleString("fr-FR")} MAD`;
  };

  // ========================================
  // GET PROPERTY IMAGE
  // ========================================

  const getPropertyImage = (property) => {
    if (
      !property ||
      !Array.isArray(property.images) ||
      property.images.length === 0
    ) {
      return null;
    }

    return resolvePropertyImage(property.images[0]);
  };

  // ========================================
  // RENDER PROPERTY CARD
  // ========================================

  const renderPropertyCard = (property) => {
    const propertyImage = getPropertyImage(property);

    return (
      <article
        className={`admin-property-card ${
          draggedId === property._id ? "is-dragging" : ""
        }`}
        key={property._id}
        draggable={!savingRanking}
        onDragStart={(event) =>
          handleDragStart(event, property._id)
        }
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) =>
          handleDropOnProperty(event, property._id)
        }
        onDragEnd={() => setDraggedId(null)}
      >
        {/* IMAGE */}

        <div className="admin-property-image">
          {propertyImage ? (
            <img
              src={propertyImage}
              alt={property.title || "Propriété"}
            />
          ) : (
            <div className="admin-property-no-image">
              <FaHome />
              <span>Aucune image</span>
            </div>
          )}

          <div className="admin-property-image-overlay"></div>

          {property.status && (
            <span className="admin-property-status">
              {property.status}
            </span>
          )}

          {property.isPinned && (
            <span className="admin-property-pinned-badge">
              <FaThumbtack />
              Prioritaire
            </span>
          )}
        </div>

        {/* CONTENT */}

        <div className="admin-property-content">

          {/* RANKING CONTROLS */}

          <div className="admin-property-ranking-controls">

            <span
              className="admin-property-drag-handle"
              title="Maintenir et déplacer pour réorganiser"
            >
              <FaGripVertical />
              <span>Déplacer</span>
            </span>

            <button
              type="button"
              className={`admin-property-pin-button ${
                property.isPinned ? "active" : ""
              }`}
              onClick={() => handlePinToggle(property._id)}
              disabled={savingRanking}
              title={
                property.isPinned
                  ? "Retirer des propriétés prioritaires"
                  : "Mettre en priorité"
              }
            >
              <FaThumbtack />
              <span>
                {property.isPinned ? "Retirer la priorité" : "Épingler"}
              </span>
            </button>

          </div>

          {/* TYPE */}

          <span className="admin-property-type">
            {property.type || "Immobilier"}
          </span>

          {/* TITLE */}

          <h2>{property.title || "Sans titre"}</h2>

          {/* LOCATION */}

          {property.location && (
            <div className="admin-property-location">
              <FaMapMarkerAlt />
              <span>{property.location}</span>
            </div>
          )}

          {/* PRICE */}

          <div className="admin-property-price">
            <FaMoneyBillWave />
            <span>{formatPrice(property.price)}</span>
          </div>

          {/* DETAILS */}

          <div className="admin-property-details">

            {property.surface && (
              <span>
                <FaRulerCombined />
                {property.surface}
              </span>
            )}

            {property.bedrooms !== undefined &&
              property.bedrooms !== null && (
                <span>
                  <FaBed />
                  {property.bedrooms} chambre
                  {property.bedrooms > 1 ? "s" : ""}
                </span>
              )}

            {property.bathrooms !== undefined &&
              property.bathrooms !== null && (
                <span>
                  <FaBath />
                  {property.bathrooms} salle
                  {property.bathrooms > 1 ? "s" : ""} de bain
                </span>
              )}

          </div>

          {/* ACTIONS */}

          <div className="admin-property-actions">

            <Link
              to={`/properties/${property._id}`}
              className="admin-property-view"
              title="Voir la propriété"
            >
              <FaEye />
              <span>Voir</span>
            </Link>

            <Link
              to={`/admin/properties/${property._id}/edit`}
              className="admin-property-edit"
              title="Modifier la propriété"
            >
              <FaEdit />
              <span>Modifier</span>
            </Link>

            <button
              type="button"
              className="admin-property-delete"
              onClick={() => handleDelete(property)}
              disabled={deletingId === property._id}
              title="Supprimer la propriété"
            >
              <FaTrash />
              <span>
                {deletingId === property._id
                  ? "Suppression..."
                  : "Supprimer"}
              </span>
            </button>

          </div>
        </div>
      </article>
    );
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <main className="admin-properties-page">
        <div className="admin-properties-container">
          <div className="admin-properties-loading">
            <div className="admin-loading-spinner"></div>
            <span>Chargement des propriétés...</span>
            <small>Connexion à la base de données</small>
          </div>
        </div>
      </main>
    );
  }

  // ========================================
  // SEPARATE PINNED / UNPINNED
  // ========================================

  const pinnedProperties = orderedProperties.filter(
    (property) => property.isPinned
  );

  const unpinnedProperties = orderedProperties.filter(
    (property) => !property.isPinned
  );

  // ========================================
  // PAGE
  // ========================================

  return (
    <main className="admin-properties-page">
      <div className="admin-properties-container">

        {/* HEADER */}

        <header className="admin-properties-header">

          <Link to="/admin" className="admin-properties-back-button">
            <FaArrowLeft />
            <span>Retour au dashboard</span>
          </Link>

          <div className="admin-properties-header-content">
            <span className="admin-properties-label">
              A2E IMMOBILIER
            </span>

            <h1>Gestion des propriétés</h1>

            <p>
              Gérez vos biens et définissez leur ordre d'affichage.
            </p>
          </div>

          <Link
            to="/admin/properties/new"
            className="admin-properties-add-button"
          >
            <FaPlus />
            <span>Ajouter un bien</span>
          </Link>

        </header>

        {/* TOOLBAR */}

        <div className="admin-properties-toolbar">

          <div className="admin-properties-count">
            <span className="admin-properties-count-number">
              {orderedProperties.length}
            </span>

            <span>
              {orderedProperties.length === 1
                ? " propriété"
                : " propriétés"}
            </span>
          </div>

          <div className="admin-properties-toolbar-line"></div>

          <span className="admin-properties-toolbar-text">
            Base de données
          </span>

        </div>

        {/* LOAD ERROR */}

        {error && (
          <div className="admin-properties-error">
            <div className="admin-error-icon">!</div>
            <div>
              <strong>Impossible de charger les propriétés</strong>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* RANKING FEEDBACK */}

        {savingRanking && (
          <div className="admin-ranking-feedback">
            Enregistrement du classement...
          </div>
        )}

        {rankingError && (
          <div className="admin-properties-error">
            <div className="admin-error-icon">!</div>
            <div>
              <strong>Erreur de classement</strong>
              <span>{rankingError}</span>
            </div>
          </div>
        )}

        {/* EMPTY STATE */}

        {!error && orderedProperties.length === 0 && (
          <div className="admin-properties-empty">

            <div className="admin-empty-icon">
              <FaHome />
            </div>

            <span className="admin-empty-label">
              A2E IMMOBILIER
            </span>

            <h2>Aucune propriété</h2>

            <p>
              Vous n'avez encore ajouté aucun bien immobilier dans
              votre base de données.
            </p>

            <Link
              to="/admin/properties/new"
              className="admin-properties-empty-button"
            >
              <FaPlus />
              Ajouter votre premier bien
            </Link>

          </div>
        )}

        {/* PINNED SECTION */}

        {orderedProperties.length > 0 && (
          <section
            className="admin-ranking-section"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => handleDropOnSection(event, true)}
          >

            <div className="admin-ranking-section-header">
              <div>
                <h2>
                  <FaThumbtack />
                  Propriétés prioritaires
                </h2>

                <p>
                  Ces propriétés apparaissent en premier sur votre site.
                </p>
              </div>

              <span>{pinnedProperties.length}</span>
            </div>

            {pinnedProperties.length > 0 ? (
              <div className="admin-properties-grid">
                {pinnedProperties.map(renderPropertyCard)}
              </div>
            ) : (
              <div className="admin-ranking-empty">
                Glissez un bien ici ou utilisez le bouton « Épingler ».
              </div>
            )}

          </section>
        )}

        {/* NORMAL SECTION */}

        {orderedProperties.length > 0 && (
          <section
            className="admin-ranking-section"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => handleDropOnSection(event, false)}
          >

            <div className="admin-ranking-section-header">
              <div>
                <h2>
                  <FaHome />
                  Autres propriétés
                </h2>

                <p>
                  Les autres biens affichés après les propriétés prioritaires.
                </p>
              </div>

              <span>{unpinnedProperties.length}</span>
            </div>

            {unpinnedProperties.length > 0 ? (
              <div className="admin-properties-grid">
                {unpinnedProperties.map(renderPropertyCard)}
              </div>
            ) : (
              <div className="admin-ranking-empty">
                Aucune autre propriété pour le moment.
              </div>
            )}

          </section>
        )}

      </div>
    </main>
  );
}

export default Properties;
