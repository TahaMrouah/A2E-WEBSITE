
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaHome,
    FaBuilding,
    FaKey,
    FaPlus,
    FaArrowRight,
    FaSignOutAlt,
    FaChartLine,
    FaMapMarkerAlt,
    FaBed,
    FaBath,
    FaEdit,
    FaRulerCombined,
    FaHandshake,
    FaLeaf,
    FaGripVertical,
    FaThumbtack,
} from "react-icons/fa";

import {
    updatePropertyRanking,
} from "../Data/propertyApi";

import API_URL from "../configs/api";
import useProperties from "../hooks/useProperties";
import { resolvePropertyImage } from "../Data/propertyImage";

import "../Style/Admin/dashboard.css";


export default function Dashboard() {

    const navigate = useNavigate();

    const {
        properties = [],
        loading,
        error,
    } = useProperties();

    const [collaborations, setCollaborations] = useState([]);
    const [collaborationsLoading, setCollaborationsLoading] = useState(true);
    const [collaborationsError, setCollaborationsError] = useState("");

    const [orderedProperties, setOrderedProperties] = useState([]);
    const [draggedId, setDraggedId] = useState(null);

    const [savingRanking, setSavingRanking] = useState(false);
    const [rankingError, setRankingError] = useState("");

    const [isTouchDevice, setIsTouchDevice] = useState(false);


    /* =====================================================
       DEVICE DETECTION
    ===================================================== */

    useEffect(() => {

        const mediaQuery = window.matchMedia("(pointer: coarse)");

        const updateDevice = () => {
            setIsTouchDevice(mediaQuery.matches);
        };

        updateDevice();

        mediaQuery.addEventListener("change", updateDevice);

        return () => {
            mediaQuery.removeEventListener("change", updateDevice);
        };

    }, []);


    /* =====================================================
       SYNCHRONIZE PROPERTIES
    ===================================================== */

    useEffect(() => {

        setOrderedProperties(properties);

    }, [properties]);


    /* =====================================================
       SAVE PROPERTY RANKING
    ===================================================== */

    const saveDashboardRanking = async (nextProperties) => {

        const previousProperties = orderedProperties;

        try {

            setSavingRanking(true);
            setRankingError("");

            setOrderedProperties(nextProperties);

            const pinnedIds = nextProperties
                .filter((property) => property.isPinned)
                .map((property) => property._id);

            const unpinnedIds = nextProperties
                .filter((property) => !property.isPinned)
                .map((property) => property._id);

            const savedProperties = await updatePropertyRanking({
                pinnedIds,
                unpinnedIds,
            });

            if (Array.isArray(savedProperties)) {
                setOrderedProperties(savedProperties);
            } else {
                setOrderedProperties(nextProperties);
            }

        } catch (err) {

            console.error("Dashboard ranking error:", err);

            setRankingError(
                err.message || "Impossible d'enregistrer le classement."
            );

            try {

                const response = await fetch(`${API_URL}/properties`, {
                    method: "GET",
                    credentials: "include",
                });

                if (!response.ok) {
                    throw new Error("Impossible de récupérer le classement.");
                }

                const refreshedProperties = await response.json();

                setOrderedProperties(
                    Array.isArray(refreshedProperties)
                        ? refreshedProperties
                        : previousProperties
                );

            } catch (refreshError) {

                console.error("Ranking refresh error:", refreshError);

                setOrderedProperties(previousProperties);

            }

        } finally {

            setSavingRanking(false);
            setDraggedId(null);

        }
    };


    /* =====================================================
       PIN / UNPIN
    ===================================================== */

    const handleDashboardPin = async (propertyId) => {

        if (savingRanking) return;

        const next = orderedProperties.map((property) => ({
            ...property,
        }));

        const index = next.findIndex(
            (property) => property._id === propertyId
        );

        if (index === -1) return;

        const [property] = next.splice(index, 1);

        property.isPinned = !property.isPinned;

        if (property.isPinned) {

            const firstUnpinned = next.findIndex(
                (item) => !item.isPinned
            );

            const insertIndex =
                firstUnpinned === -1 ? next.length : firstUnpinned;

            next.splice(insertIndex, 0, property);

        } else {

            const firstUnpinned = next.findIndex(
                (item) => !item.isPinned
            );

            const insertIndex =
                firstUnpinned === -1 ? next.length : firstUnpinned;

            next.splice(insertIndex, 0, property);

        }

        await saveDashboardRanking(next);
    };


    /* =====================================================
       DESKTOP DRAG AND DROP
    ===================================================== */

    const handleDashboardDragStart = (event, propertyId) => {

        if (savingRanking || isTouchDevice) {
            event.preventDefault();
            return;
        }

        setDraggedId(propertyId);

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", propertyId);
    };


    const handleDashboardDrop = async (event, targetId) => {

        event.preventDefault();
        event.stopPropagation();

        if (savingRanking) return;

        const sourceId =
            draggedId || event.dataTransfer.getData("text/plain");

        if (!sourceId || sourceId === targetId) {
            setDraggedId(null);
            return;
        }

        const next = orderedProperties.map((property) => ({
            ...property,
        }));

        const sourceIndex = next.findIndex(
            (property) => property._id === sourceId
        );

        if (sourceIndex === -1) return;

        const [movingProperty] = next.splice(sourceIndex, 1);

        const targetIndex = next.findIndex(
            (property) => property._id === targetId
        );

        if (targetIndex === -1) return;

        movingProperty.isPinned = Boolean(
            next[targetIndex].isPinned
        );

        next.splice(targetIndex, 0, movingProperty);

        await saveDashboardRanking(next);
    };


    /* =====================================================
       DROP INTO PINNED / NORMAL SECTIONS
    ===================================================== */

    const handleDashboardSectionDrop = async (
        event,
        shouldBePinned
    ) => {

        event.preventDefault();

        if (savingRanking) return;

        const sourceId =
            draggedId || event.dataTransfer.getData("text/plain");

        if (!sourceId) return;

        const next = orderedProperties.map((property) => ({
            ...property,
        }));

        const sourceIndex = next.findIndex(
            (property) => property._id === sourceId
        );

        if (sourceIndex === -1) return;

        const [movingProperty] = next.splice(sourceIndex, 1);

        movingProperty.isPinned = shouldBePinned;

        if (shouldBePinned) {

            const firstUnpinned = next.findIndex(
                (property) => !property.isPinned
            );

            const insertIndex =
                firstUnpinned === -1 ? next.length : firstUnpinned;

            next.splice(insertIndex, 0, movingProperty);

        } else {

            next.push(movingProperty);

        }

        await saveDashboardRanking(next);
    };


    /* =====================================================
       STATISTICS
    ===================================================== */

    const totalProperties = properties.length;

    const propertiesForSale = properties.filter((property) =>
        property.status?.toLowerCase().includes("vendre")
    ).length;

    const propertiesForRent = properties.filter((property) =>
        property.status?.toLowerCase().includes("louer")
    ).length;


    /* =====================================================
       COLLABORATION REQUESTS
    ===================================================== */

    useEffect(() => {

        const controller = new AbortController();

        const fetchCollaborations = async () => {

            try {

                setCollaborationsError("");

                const response = await fetch(
                    `${API_URL}/collaboration`,
                    {
                        method: "GET",
                        credentials: "include",
                        signal: controller.signal,
                    }
                );

                const data = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(
                        data.message || "Impossible de charger les demandes."
                    );
                }

                setCollaborations(data.collaborations || []);

            } catch (err) {

                if (err.name !== "AbortError") {
                    setCollaborationsError(
                        err.message || "Une erreur est survenue."
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setCollaborationsLoading(false);
                }

            }
        };

        fetchCollaborations();

        return () => controller.abort();

    }, []);


    /* =====================================================
       LOGOUT
    ===================================================== */

    const handleLogout = async () => {

        try {

            const response = await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Impossible de se déconnecter.");
            }

            navigate("/admin/login", { replace: true });

        } catch (err) {

            console.error("Logout error:", err);

            window.alert(
                err.message || "Erreur lors de la déconnexion."
            );

        }
    };


    /* =====================================================
       PROPERTY ROW COMPONENT
    ===================================================== */

    const renderProperty = (property) => {

        const pinned = Boolean(property.isPinned);

        return (

            <div
                className={`admin-property-row ${
                    draggedId === property._id
                        ? "dashboard-dragging"
                        : ""
                }`}

                key={property._id}

                draggable={!savingRanking && !isTouchDevice}

                onDragStart={(event) =>
                    handleDashboardDragStart(event, property._id)
                }

                onDragOver={(event) => event.preventDefault()}

                onDrop={(event) =>
                    handleDashboardDrop(event, property._id)
                }

                onDragEnd={() => setDraggedId(null)}
            >

                {/* DRAG HANDLE */}

                <FaGripVertical className="dashboard-drag-icon" />


                {/* IMAGE */}

                <div className="admin-property-image">

                    {property.images?.length > 0 ? (

                        <img
                            src={resolvePropertyImage(property.images[0])}
                            alt={property.title || "Propriété A2E"}
                            loading="lazy"
                        />

                    ) : (

                        <FaHome />

                    )}

                </div>


                {/* PROPERTY INFORMATION */}

                <div className="admin-property-info">

                    <h3 title={property.title}>
                        {property.title || "Propriété sans titre"}
                    </h3>

                    <div className="admin-property-location">

                        <FaMapMarkerAlt />

                        <span>
                            {property.location || "Localisation non précisée"}
                        </span>

                    </div>

                    <div className="admin-property-meta">

                        <span>
                            <FaBed />
                            {property.bedrooms ?? 0}
                        </span>

                        <span>
                            <FaBath />
                            {property.bathrooms ?? 0}
                        </span>

                        <span>
                            <FaRulerCombined />
                            {property.surface ?? 0} m²
                        </span>

                    </div>

                    <div className="admin-property-price">

                        <small>PRIX</small>

                        <strong>
                            {Number(property.price || 0).toLocaleString("fr-FR")} MAD
                        </strong>

                    </div>

                </div>


                {/* PIN BUTTON */}

                <button
                    type="button"
                    className={`dashboard-pin-button ${
                        pinned ? "active" : ""
                    }`}
                    disabled={savingRanking}
                    onClick={() => handleDashboardPin(property._id)}
                    title={
                        pinned
                            ? "Retirer la priorité"
                            : "Épingler cette propriété"
                    }
                    aria-label={
                        pinned
                            ? "Retirer la priorité"
                            : "Épingler cette propriété"
                    }
                >

                    <FaThumbtack />

                </button>


                {/* EDIT BUTTON */}

                <Link
                    to={`/admin/properties/${property._id}/edit`}
                    className="admin-property-edit"
                    aria-label={`Modifier ${property.title || "la propriété"}`}
                    title="Modifier la propriété"
                >

                    <FaEdit />

                    <span>Modifier</span>

                </Link>

            </div>

        );
    };


    /* =====================================================
       LOADING
    ===================================================== */

    if (loading) {

        return (

            <main className="admin-dashboard">

                <section className="admin-dashboard-content">

                    <div
                        style={{
                            minHeight: "100vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: "Georgia, serif",
                            color: "#292620",
                        }}
                    >

                        Chargement des données...

                    </div>

                </section>

            </main>

        );
    }


    /* =====================================================
       DASHBOARD
    ===================================================== */

    return (

        <main className="admin-dashboard">

            {/* SIDEBAR */}

            <aside className="admin-sidebar">

                <div className="admin-sidebar-logo">

                    <span>A2E</span>

                    <small>IMMOBILIER</small>

                </div>


                <nav className="admin-sidebar-nav">

                    <span className="admin-nav-title">
                        ADMINISTRATION
                    </span>

                    <Link to="/admin" className="admin-nav-link active">
                        <FaChartLine />
                        <span>Dashboard</span>
                    </Link>

                    <Link to="/admin/properties" className="admin-nav-link">
                        <FaBuilding />
                        <span>Propriétés</span>
                    </Link>

                    <Link to="/admin/collaborations" className="admin-nav-link">
                        <FaHandshake />
                        <span>Collaborations</span>
                    </Link>

                    <Link to="/admin/projects" className="admin-nav-link">
                        <FaLeaf />
                        <span>Nos Projets</span>
                    </Link>

                </nav>


                <div className="admin-sidebar-bottom">

                    <Link to="/properties" className="admin-view-site">
                        <span>Voir le site</span>
                        <FaArrowRight />
                    </Link>

                    <button
                        type="button"
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        <span>Déconnexion</span>
                    </button>

                </div>

            </aside>


            {/* MAIN CONTENT */}

            <section className="admin-dashboard-content">


                {/* HEADER */}

                <header className="admin-dashboard-header">

                    <div>

                        <span className="admin-dashboard-label">
                            A2E IMMOBILIER
                        </span>

                        <h1>Dashboard</h1>

                    </div>

                    <div className="admin-header-actions">

                        <span className="admin-welcome">
                            Administration
                        </span>

                        <div className="admin-avatar">
                            A
                        </div>

                    </div>

                </header>


                {/* PROPERTY ERROR */}

                {error && (

                    <div
                        role="alert"
                        style={{
                            marginBottom: 25,
                            padding: "15px 20px",
                            border: "1px solid #eadbd7",
                            borderRadius: 7,
                            background: "#fff9f7",
                            color: "#a45b50",
                            fontSize: 13,
                        }}
                    >

                        Impossible de charger les propriétés : {error}

                    </div>

                )}


                {/* STATISTICS */}

                <section className="admin-statistics">

                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            <FaBuilding />
                        </div>

                        <div className="admin-stat-content">

                            <span>TOTAL PROPRIÉTÉS</span>

                            <strong>{totalProperties}</strong>

                            <small>Biens dans votre catalogue</small>

                        </div>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            <FaHome />
                        </div>

                        <div className="admin-stat-content">

                            <span>À VENDRE</span>

                            <strong>{propertiesForSale}</strong>

                            <small>Propriétés à vendre</small>

                        </div>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            <FaKey />
                        </div>

                        <div className="admin-stat-content">

                            <span>À LOUER</span>

                            <strong>{propertiesForRent}</strong>

                            <small>Propriétés à louer</small>

                        </div>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            <FaHandshake />
                        </div>

                        <div className="admin-stat-content">

                            <span>COLLABORATIONS</span>

                            <strong>
                                {collaborationsLoading
                                    ? "..."
                                    : collaborations.length}
                            </strong>

                            <small>Demandes de propriétaires reçues</small>

                        </div>

                    </div>

                </section>


                {/* DASHBOARD GRID */}

                <section className="admin-dashboard-grid">


                    {/* PROPERTY RANKING */}

                    <div className="admin-recent-properties">

                        <div className="admin-section-header">

                            <div>

                                <span className="admin-section-label">
                                    CATALOGUE
                                </span>

                                <h2>Classement des propriétés</h2>

                                <p>
                                    Épinglez et réorganisez vos biens immobiliers.
                                </p>

                            </div>

                            <Link
                                to="/admin/properties"
                                className="admin-section-link"
                            >
                                Gestion complète
                                <FaArrowRight />
                            </Link>

                        </div>


                        {savingRanking && (

                            <p className="dashboard-ranking-feedback">
                                Enregistrement du classement...
                            </p>

                        )}

                        {rankingError && (

                            <p
                                className="dashboard-ranking-error"
                                role="alert"
                            >
                                {rankingError}
                            </p>

                        )}


                        {/* PINNED PROPERTIES */}

                        <div
                            className="dashboard-ranking-group"
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) =>
                                handleDashboardSectionDrop(event, true)
                            }
                        >

                            <div className="dashboard-ranking-heading">

                                <h3>
                                    <FaThumbtack />
                                    Propriétés prioritaires
                                </h3>

                                <span>
                                    {orderedProperties.filter(
                                        (p) => p.isPinned
                                    ).length}
                                </span>

                            </div>


                            <div className="admin-property-list">

                                {orderedProperties
                                    .filter((property) => property.isPinned)
                                    .map(renderProperty)}

                                {orderedProperties.filter(
                                    (p) => p.isPinned
                                ).length === 0 && (

                                    <p className="dashboard-ranking-empty">
                                        Glissez un bien ici ou épinglez une propriété.
                                    </p>

                                )}

                            </div>

                        </div>


                        {/* NORMAL PROPERTIES */}

                        <div
                            className="dashboard-ranking-group"
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) =>
                                handleDashboardSectionDrop(event, false)
                            }
                        >

                            <div className="dashboard-ranking-heading">

                                <h3>
                                    <FaBuilding />
                                    Autres propriétés
                                </h3>

                                <span>
                                    {orderedProperties.filter(
                                        (p) => !p.isPinned
                                    ).length}
                                </span>

                            </div>


                            <div className="admin-property-list">

                                {orderedProperties
                                    .filter((property) => !property.isPinned)
                                    .map(renderProperty)}

                                {orderedProperties.filter(
                                    (p) => !p.isPinned
                                ).length === 0 && (

                                    <p className="dashboard-ranking-empty">
                                        Toutes les propriétés sont prioritaires.
                                    </p>

                                )}

                            </div>

                        </div>

                    </div>


                    {/* QUICK ACTIONS */}

                    <div className="admin-quick-actions">

                        <div className="admin-section-header">

                            <div>

                                <span className="admin-section-label">
                                    ACTIONS
                                </span>

                                <h2>Accès rapide</h2>

                            </div>

                        </div>


                        <div className="admin-actions-list">

                            <Link
                                to="/admin/properties/new"
                                className="admin-action-card primary"
                            >

                                <div className="admin-action-icon">
                                    <FaPlus />
                                </div>

                                <div>

                                    <strong>Ajouter une propriété</strong>

                                    <span>Créer une nouvelle annonce</span>

                                </div>

                                <FaArrowRight className="admin-action-arrow" />

                            </Link>


                            <Link
                                to="/admin/properties"
                                className="admin-action-card"
                            >

                                <div className="admin-action-icon">
                                    <FaBuilding />
                                </div>

                                <div>

                                    <strong>Gérer les propriétés</strong>

                                    <span>Modifier les annonces</span>

                                </div>

                                <FaArrowRight className="admin-action-arrow" />

                            </Link>


                            <Link
                                to="/properties"
                                className="admin-action-card"
                            >

                                <div className="admin-action-icon">
                                    <FaHome />
                                </div>

                                <div>

                                    <strong>Voir le site</strong>

                                    <span>Consulter le site public</span>

                                </div>

                                <FaArrowRight className="admin-action-arrow" />

                            </Link>

                        </div>


                        {/* COLLABORATION SUMMARY */}

                        <section className="admin-collaboration-card">

                            <span className="admin-section-label">
                                CONTACTS CLIENTS
                            </span>

                            <h2>Demandes de collaboration</h2>

                            <p>
                                Consultez les propriétaires souhaitant confier
                                leur bien à A2E.
                            </p>

                            {collaborationsError && (

                                <p role="alert" style={{ color: "#a4473c" }}>
                                    {collaborationsError}
                                </p>

                            )}

                            <p>

                                <strong>
                                    {collaborationsLoading
                                        ? "..."
                                        : collaborations.length}
                                </strong>

                                {" "}demande(s) reçue(s)

                            </p>

                            <Link
                                to="/admin/collaborations"
                                className="admin-section-link"
                            >
                                Gérer les demandes
                                <FaArrowRight />
                            </Link>


                            {!collaborationsLoading &&
                                !collaborationsError &&
                                collaborations.slice(0, 3).map((item) => (

                                    <div
                                        key={item._id}
                                        style={{
                                            padding: "12px 0",
                                            borderTop: "1px solid #eee9df",
                                        }}
                                    >

                                        <strong>
                                            {item.firstName} {item.lastName}
                                        </strong>

                                        <div
                                            style={{
                                                color: "#777",
                                                fontSize: 13,
                                            }}
                                        >
                                            {item.propertyType ||
                                                "Type de bien non précisé"}
                                        </div>

                                        <small>
                                            Statut : {item.status || "pending"}
                                        </small>

                                    </div>

                                ))}

                        </section>

                    </div>

                </section>


                {/* PROJECT MANAGEMENT */}

                <section className="admin-projects-section">

                    <div className="admin-section-header">

                        <div>

                            <span className="admin-section-label">
                                GESTION DES PROGRAMMES
                            </span>

                            <h2>Projets immobiliers</h2>

                            <p>
                                Gérez les lots, les bureaux et leur disponibilité.
                            </p>

                        </div>

                    </div>


                    <div className="admin-projects-grid">


                        <Link
                            to="/admin/projects/green-lotus"
                            className="admin-project-card"
                        >

                            <div className="admin-project-icon">
                                <FaLeaf />
                            </div>

                            <div className="admin-project-info">

                                <span>PROJET IMMOBILIER</span>

                                <h3>Green Lotus</h3>

                                <p>
                                    Gérer les magasins commerciaux,
                                    les prix et les statuts.
                                </p>

                            </div>

                            <FaArrowRight className="admin-project-arrow" />

                        </Link>


                        <Link
                            to="/admin/projects/central-hills"
                            className="admin-project-card"
                        >

                            <div className="admin-project-icon">
                                <FaBuilding />
                            </div>

                            <div className="admin-project-info">

                                <span>PROJET IMMOBILIER</span>

                                <h3>Central Hills</h3>

                                <p>
                                    Gérer les bureaux, les surfaces,
                                    les prix et les statuts.
                                </p>

                            </div>

                            <FaArrowRight className="admin-project-arrow" />

                        </Link>

                    </div>

                </section>


                {/* FOOTER */}

                <footer className="admin-dashboard-footer">

                    <span>A2E IMMOBILIER</span>

                    <span>Administration</span>

                    <span>© {new Date().getFullYear()}</span>

                </footer>

            </section>

        </main>

    );

}
