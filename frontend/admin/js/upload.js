const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
    logoutButton.addEventListener("click", () => MAKAuth.logout());
}


const API_BASE_URL = "https://mak-photography-backend.onrender.com/api";

const gallerySelect = document.getElementById("gallerySelect");
const photoInput = document.getElementById("photoInput");
const dropZone = document.getElementById("dropZone");
const previewGrid = document.getElementById("previewGrid");
const previewSection = document.getElementById("previewSection");
const selectedCount = document.getElementById("selectedCount");
const uploadButton = document.getElementById("uploadButton");
const uploadStatus = document.getElementById("uploadStatus");

let selectedFiles = [];
let previewUrls = [];

async function loadGalleries() {
    try {
        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/admin/galleries`
        );

        if (!response.ok) {
            throw new Error("Unable to load galleries");
        }

        const galleries = await response.json();

        gallerySelect.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Choose a gallery";
        gallerySelect.appendChild(placeholder);

        galleries.forEach(gallery => {
            const option = document.createElement("option");
            option.value = gallery.id;
            option.textContent = gallery.title;
            gallerySelect.appendChild(option);
        });

    } catch (error) {
        gallerySelect.innerHTML =
            '<option value="">Failed to load galleries</option>';
        console.error(error);
    }
}

function addFiles(files) {
    const validFiles = Array.from(files).filter(file => {
        const validType = ["image/jpeg", "image/png"].includes(file.type);
        const validSize = file.size <= 60 * 1024 * 1024;

        if (!validType) {
            showStatus(`${file.name}: Only JPEG and PNG are supported.`, true);
        } else if (!validSize) {
            showStatus(`${file.name}: Maximum size is 60 MB.`, true);
        }

        return validType && validSize;
    });

    selectedFiles = [...selectedFiles, ...validFiles];
    renderPreviews();
}

function renderPreviews() {
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    previewUrls = [];

    previewGrid.replaceChildren();

    selectedFiles.forEach((file, index) => {
        const card = document.createElement("div");
        card.className = "preview-card";

        const image = document.createElement("img");
        const url = URL.createObjectURL(file);
        previewUrls.push(url);
        image.src = url;
        image.alt = file.name;

        const name = document.createElement("p");
        name.textContent = file.name;

        const removeButton = document.createElement("button");
        removeButton.className = "remove-photo";
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", `Remove ${file.name}`);

        removeButton.addEventListener("click", () => {
            selectedFiles.splice(index, 1);
            renderPreviews();
        });

        card.append(image, name, removeButton);
        previewGrid.appendChild(card);
    });

    selectedCount.textContent = `${selectedFiles.length} photos`;
    previewSection.hidden = selectedFiles.length === 0;

    if (selectedFiles.length > 0) {
        requestAnimationFrame(() => {
            previewSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }

    uploadButton.disabled = selectedFiles.length === 0;
}

function showStatus(message, isError = false) {
    uploadStatus.textContent = message;
    uploadStatus.className =
        isError ? "upload-status error" : "upload-status success";
}

document.getElementById("browseButton").addEventListener("click", () => {
    photoInput.click();
});

photoInput.addEventListener("change", event => {
    addFiles(event.target.files);
    photoInput.value = "";
});

dropZone.addEventListener("dragover", event => {
    event.preventDefault();
    dropZone.classList.add("drag-over");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
});

dropZone.addEventListener("drop", event => {
    event.preventDefault();
    dropZone.classList.remove("drag-over");
    addFiles(event.dataTransfer.files);
});

document.getElementById("clearButton").addEventListener("click", () => {
    selectedFiles = [];
    renderPreviews();
    showStatus("");
});

let toastTimer;

function showToast(message) {
    const toast = document.getElementById("uploadToast");
    const toastMessage = document.getElementById("toastMessage");

    toastMessage.textContent = message;

    clearTimeout(toastTimer);

    toast.classList.add("show");

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 4000);
}

uploadButton.addEventListener("click", async () => {
    const galleryId = gallerySelect.value;

    if (!galleryId) {
        showStatus("Please select a gallery first.", true);
        return;
    }

    if (selectedFiles.length === 0) {
        showStatus("Please select at least one photograph.", true);
        return;
    }

    const filesToUpload = [...selectedFiles];
    const formData = new FormData();

    filesToUpload.forEach(file => {
        formData.append("files", file);
    });

    uploadButton.disabled = true;
    uploadButton.textContent = "Uploading...";
    uploadStatus.textContent = "";

    try {
        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/galleries/${galleryId}/photos/bulk`,
            {
                method: "POST",
                body: formData
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `HTTP ${response.status}`);
        }

        const uploadedPhotos = await response.json();

        console.log("Upload response:", uploadedPhotos);

        showToast(
            `Successfully uploaded ${uploadedPhotos.length} photographs.`
        );

        selectedFiles = [];
        renderPreviews();

        photoInput.value = "";

    } catch (error) {
        console.error("Photo upload failed:", error);
        showStatus(`Upload failed: ${error.message}`, true);

    } finally {
        uploadButton.disabled = selectedFiles.length === 0;
        uploadButton.textContent = "Upload photographs";
    }
});

loadGalleries();
