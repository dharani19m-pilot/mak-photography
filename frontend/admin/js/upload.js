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

// Automatically resize large photographs in the browser before sending them
// to the backend. This keeps full-resolution decoding off the Render server.
const MAX_IMAGE_DIMENSION = 2560;
const JPEG_QUALITY = 0.85;

async function optimisePhoto(file) {
    if (typeof createImageBitmap !== "function") {
        throw new Error(
            "This browser does not support automatic photo optimisation. Please use an up-to-date Chrome, Edge, or Safari browser."
        );
    }

    let bitmap;

    try {
        bitmap = await createImageBitmap(file);

        // Scale proportionally so portrait and landscape photographs are not distorted.
        const scale = Math.min(
            1,
            MAX_IMAGE_DIMENSION / bitmap.width,
            MAX_IMAGE_DIMENSION / bitmap.height
        );

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);

        const context = canvas.getContext("2d", { alpha: false });

        if (!context) {
            throw new Error("Unable to prepare this photograph for upload.");
        }

        // Fill white first so transparent PNG areas do not turn black in JPEG.
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise((resolve, reject) => {
            canvas.toBlob(result => {
                if (result) {
                    resolve(result);
                } else {
                    reject(new Error("Could not optimise " + file.name));
                }
            }, "image/jpeg", JPEG_QUALITY);
        });

        const baseName = file.name.replace(/\.[^.]+$/, "");

        return new File([blob], baseName + ".jpg", {
            type: "image/jpeg",
            lastModified: file.lastModified
        });
    } finally {
        if (bitmap) {
            bitmap.close();
        }
    }
}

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

    uploadButton.disabled = true;
    uploadButton.textContent = "Preparing photographs...";
    uploadStatus.textContent = "";

    try {
        const optimisedFiles = [];

        for (let index = 0; index < filesToUpload.length; index++) {
            const file = filesToUpload[index];

            showStatus(
                `Optimising photograph ${index + 1} of ${filesToUpload.length}: ${file.name}`
            );

            const optimisedFile = await optimisePhoto(file);
            console.info("Photo optimised:", file.name, "original bytes:", file.size, "optimised bytes:", optimisedFile.size);
            optimisedFiles.push(optimisedFile);
        }

        const formData = new FormData();

        optimisedFiles.forEach(file => {
            formData.append("files", file);
        });

        uploadButton.textContent = "Uploading photographs...";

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
