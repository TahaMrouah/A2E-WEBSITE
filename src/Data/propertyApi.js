const API_URL = "https://api.a2eimmo.ma/api/properties";


// ========================================
// GET ALL PROPERTIES
// PUBLIC
// ========================================

export async function getProperties() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error("Failed to load properties");
    }

    return await response.json();
}

// ========================================
// GET ONE PROPERTY
// PUBLIC
// ========================================

export async function getProperty(id) {
    const response = await fetch(`${API_URL}/${id}`);

    if (!response.ok) {
        throw new Error("Property not found");
    }

    return await response.json();
}

// ========================================
// CREATE PROPERTY
// ADMIN ONLY
// ========================================

export async function addProperty(property) {
    const response = await fetch(API_URL, {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
        },

        credentials: "include",

        body: JSON.stringify(property),
    });

    if (!response.ok) {
        const error = await response.json();

        throw new Error(
            error.message || "Failed to create property"
        );
    }

    return await response.json();
}

// ========================================
// UPDATE PROPERTY
// ADMIN ONLY
// ========================================

export async function updateProperty(id, property) {
    const response = await fetch(
        `${API_URL}/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json",
            },

            credentials: "include",

            body: JSON.stringify(property),
        }
    );

    if (!response.ok) {
        const error = await response.json();

        throw new Error(
            error.message || "Failed to update property"
        );
    }

    return await response.json();
}

// ========================================
// DELETE PROPERTY
// ADMIN ONLY
// ========================================

export async function deleteProperty(id) {
    const response = await fetch(
        `${API_URL}/${id}`,
        {
            method: "DELETE",

            credentials: "include",
        }
    );

    if (!response.ok) {
        const error = await response.json();

        throw new Error(
            error.message || "Failed to delete property"
        );
    }

    return await response.json();
}
export async function setPropertyPinned(id, isPinned) {
  const response = await fetch(`${API_URL}/${id}/pin`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ isPinned }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update pin");
  }

  return await response.json();
}

export async function reorderPinnedProperties(orderedIds) {
  const response = await fetch(`${API_URL}/reorder`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ orderedIds }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to reorder properties");
  }

  return await response.json();
}