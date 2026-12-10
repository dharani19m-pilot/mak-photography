const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
    logoutButton.addEventListener("click", () => MAKAuth.logout());
}


const API_BASE_URL = "https://mak-photography-backend.onrender.com/api";

const gallerySelect = document.getElementById("gallerySelect");
const photoGrid = document.getElementById("photoGrid");
const photoCountLabel = document.getElementById("photoCountLabel");
const editModal = document.getElementById("editModal");

let currentGalleryId = null;
let currentPhoto = null;
let currentPhotos = [];
let currentGalleries = [];
let currentGalleryCoverUrl = null;

async function loadGalleries() {
    try {
        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/admin/galleries`
        );

        if (!response.ok) {
            throw new Error("Unable to load galleries");
        }

        const galleries = await response.json();
        currentGalleries = galleries;

        gallerySelect.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select a gallery";
        gallerySelect.appendChild(placeholder);

        galleries.forEach(gallery => {
            const option = document.createElement("option");
            option.value = gallery.id;
            option.textContent = gallery.title;
            gallerySelect.appendChild(option);
        });

    } catch (error) {
        console.error(error);
        showMessage("Unable to load galleries.");
    }
}

async function loadPhotos(galleryId) {
    currentGalleryId = galleryId;

    photoGrid.replaceChildren();
    photoGrid.textContent = "Loading photographs...";

    try {
        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/galleries/${galleryId}/photos`
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        currentPhotos = await response.json();

        currentPhotos.sort(
            (a, b) => a.displayOrder - b.displayOrder
        );

        photoCountLabel.textContent =
            `${currentPhotos.length} photographs`;

        renderPhotos();

    } catch (error) {
        console.error(error);
        showMessage("Unable to load photographs.");
    }
}

function renderPhotos() {
    photoGrid.replaceChildren();

    if (currentPhotos.length === 0) {
        photoGrid.textContent =
            "No photographs found in this gallery.";
        return;
    }

    currentPhotos.forEach(photo => {
        const card = document.createElement("article");
        card.className = "photo-library-card";

        // Photograph
        const image = document.createElement("img");
        image.src = photo.secureUrl;
        image.alt = photo.altText || "MAK Photography photograph";
        image.loading = "lazy";

        // Image wrapper (no badge inside the image)
        const imageWrapper = document.createElement("div");
        imageWrapper.className = "photo-image-wrapper";
        imageWrapper.appendChild(image);

        // Check whether this is the current cover
        const isCurrentCover =
            photo.secureUrl === currentGalleryCoverUrl;

        // Photo details
        const details = document.createElement("div");
        details.className = "photo-card-details";

        // Title and cover indicator
        const titleRow = document.createElement("div");
        titleRow.className = "photo-title-row";

        const caption = document.createElement("strong");
        caption.textContent =
            photo.caption || "Untitled photograph";

        titleRow.appendChild(caption);

        if (isCurrentCover) {
            const coverBadge = document.createElement("span");
            coverBadge.className = "current-cover-badge";
            coverBadge.textContent = "✓ COVER PHOTO";

            titleRow.appendChild(coverBadge);
        }

        // Display order
        const order = document.createElement("p");
        order.textContent =
            `Display order: ${photo.displayOrder}`;

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "photo-card-actions";

        // Set as Cover button (only for non-cover photographs)
        if (!isCurrentCover) {
            const coverButton = document.createElement("button");
            coverButton.textContent = "Set as Cover";
            coverButton.type = "button";
            coverButton.className = "set-cover-button";

            coverButton.addEventListener(
                "click",
                () => setCoverPhoto(photo)
            );

            actions.appendChild(coverButton);
        }

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";

        editButton.addEventListener(
            "click",
            () => openEditModal(photo)
        );

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.className = "delete-photo-button";

        deleteButton.addEventListener(
            "click",
            () => deletePhoto(photo.id)
        );

        actions.append(editButton, deleteButton);

        // Assemble card
        details.append(titleRow, order, actions);
        card.append(imageWrapper, details);

        photoGrid.appendChild(card);
    });
}



async function setCoverPhoto(photo) {
    try {
        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/galleries/${currentGalleryId}/cover`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    photoId: photo.id
                })
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        currentGalleryCoverUrl = photo.secureUrl;
        renderPhotos();

        showLibraryToast(
            "Cover updated!",
            "This photograph is now the gallery cover."
        );

    } catch (error) {
        console.error(error);
        alert(`Unable to update gallery cover: ${error.message}`);
    }
}



function openEditModal(photo) {
    currentPhoto = photo;

    document.getElementById("editImage").src = photo.secureUrl;
    document.getElementById("captionInput").value =
        photo.caption || "";
    document.getElementById("altTextInput").value =
        photo.altText || "";
    document.getElementById("displayOrderInput").value =
        photo.displayOrder ?? 0;

    editModal.hidden = false;
}

function closeEditModal() {
    editModal.hidden = true;
    currentPhoto = null;
}

document.getElementById("closeModalButton")
    .addEventListener("click", closeEditModal);

document.getElementById("cancelEditButton")
    .addEventListener("click", closeEditModal);

document.getElementById("editPhotoForm")
    .addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentPhoto) return;

        const request = {
            caption: document.getElementById("captionInput").value.trim(),
            altText: document.getElementById("altTextInput").value.trim(),
            displayOrder: Number(
                document.getElementById("displayOrderInput").value
            )
        };

        if (!Number.isInteger(request.displayOrder) ||
            request.displayOrder < 0) {
            alert("Display order must be a whole number of 0 or greater.");
            return;
        }

        const saveButton = document.getElementById("savePhotoButton");
        saveButton.disabled = true;

        try {
            const response = await MAKAuth.fetchWithAuth(
                `${API_BASE_URL}/galleries/${currentGalleryId}/photos/${currentPhoto.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(request)
                }
            );

            if (!response.ok) {
                throw new Error(await response.text());
            }

            closeEditModal();
            await loadPhotos(currentGalleryId);
            showLibraryToast(
                "Changes saved!",
                "Your photograph details have been updated."
            );

        } catch (error) {
            console.error(error);
            alert(`Unable to update photograph: ${error.message}`);

        } finally {
            saveButton.disabled = false;
        }
    });

async function deletePhoto(photoId) {
    const confirmed = confirm(
        "Are you sure you want to delete this photograph? This also removes its Cloudinary copy."
    );

    if (!confirmed) return;

    try {
        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/galleries/${currentGalleryId}/photos/${photoId}`,
            { method: "DELETE" }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        await loadPhotos(currentGalleryId);
        showLibraryToast(
            "Photograph deleted!",
            "The photograph was successfully removed."
        );

    } catch (error) {
        console.error(error);
        alert(`Unable to delete photograph: ${error.message}`);
    }
}

function showMessage(message) {
    photoGrid.replaceChildren();
    const paragraph = document.createElement("p");
    paragraph.className = "portfolio-status";
    paragraph.textContent = message;
    photoGrid.appendChild(paragraph);
}

gallerySelect.addEventListener("change", () => {
    const selectedGallery = currentGalleries.find(
        gallery => String(gallery.id) === gallerySelect.value
    );

    if (selectedGallery) {
        currentGalleryCoverUrl =
            selectedGallery.coverImageUrl || null;

        loadPhotos(selectedGallery.id);
    } else {
        currentGalleryId = null;
        currentGalleryCoverUrl = null;
        currentPhotos = [];

        photoGrid.replaceChildren();
        photoCountLabel.textContent = "0 photographs";
    }
});

let libraryToastTimer;

function showLibraryToast(title, message) {
    const toast = document.getElementById("libraryToast");

    document.getElementById("libraryToastTitle").textContent = title;
    document.getElementById("libraryToastMessage").textContent = message;

    clearTimeout(libraryToastTimer);
    toast.classList.add("show");

    libraryToastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

loadGalleries();
