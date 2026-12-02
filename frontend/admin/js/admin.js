
const API_BASE_URL = MAKAuth.API_BASE_URL;

if (!MAKAuth.requireAuth()) {
    throw new Error("Administrator authentication required.");
}

const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
    logoutButton.addEventListener("click", () => MAKAuth.logout());
}

const adminUsername = document.getElementById("adminUsername");
const adminAvatar = document.getElementById("adminAvatar");
if (adminUsername && adminAvatar) {
    try {
        const tokenPayload = JSON.parse(atob(
            MAKAuth.getToken().split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
        ));
        const username = tokenPayload.sub || "Administrator";
        adminUsername.textContent = username;
        adminAvatar.textContent = username.charAt(0).toUpperCase();
    } catch {
        adminUsername.textContent = "Administrator";
    }
}


async function loadDashboard() {
    const galleryList = document.getElementById("galleryList");

    try {
        // Fetch published galleries
        const response = await fetch(`${API_BASE_URL}/public/galleries`);

        if (!response.ok) {
            throw new Error(`Gallery API returned HTTP ${response.status}`);
        }

        const galleries = await response.json();

        // Update gallery statistics
        document.getElementById("galleryCount").textContent =
            galleries.length;

        document.getElementById("publishedCount").textContent =
            galleries.length;

        // Fetch photographs belonging to each gallery
        const photoCounts = await Promise.all(
            galleries.map(async (gallery) => {
                const photoResponse = await MAKAuth.fetchWithAuth(
                    `${API_BASE_URL}/galleries/${gallery.id}/photos`
                );

                if (!photoResponse.ok) {
                    throw new Error(
                        `Photo API failed for gallery ${gallery.id}`
                    );
                }

                const photos = await photoResponse.json();
                return photos.length;
            })
        );

        const totalPhotos = photoCounts.reduce(
            (total, count) => total + count, 0
        );

        document.getElementById("photoCount").textContent = totalPhotos;

        // Display galleries
        galleryList.replaceChildren();

        if (galleries.length === 0) {
            galleryList.textContent = "No published galleries found.";
            return;
        }

        galleries.forEach(gallery => {
            const item = document.createElement("div");
            item.style.padding = "15px 0";
            item.style.borderBottom = "1px solid #EAE4DA";

            const title = document.createElement("strong");
            title.textContent = gallery.title;

            const category = document.createElement("p");
            category.textContent = gallery.category || "Uncategorized";
            category.style.color = "#77716A";
            category.style.marginTop = "6px";

            item.append(title, category);
            galleryList.appendChild(item);
        });

    } catch (error) {
        console.error("Dashboard loading failed:", error);
        galleryList.textContent =
            "Unable to load dashboard data. Check the browser console.";
    }
}


document.getElementById("addGalleryButton")
    .addEventListener("click", () => {
        alert("Gallery creation will be implemented in the next step.");
    });

loadDashboard();
