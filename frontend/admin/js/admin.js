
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
            MAKAuth.getToken().split(".")[1]
                .replace(/-/g, "+")
                .replace(/_/g, "/")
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
        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/admin/galleries`
        );

        if (!response.ok) {
            throw new Error(`Gallery API returned HTTP ${response.status}`);
        }

        const galleries = await response.json();

        const publishedCount =
            galleries.filter(g => g.published).length;

        document.getElementById("galleryCount").textContent =
            galleries.length;

        document.getElementById("publishedCount").textContent =
            publishedCount;

        const photoCounts = await Promise.all(
            galleries.map(async gallery => {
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

        document.getElementById("photoCount").textContent =
            photoCounts.reduce((total, count) => total + count, 0);

        galleryList.replaceChildren();

        if (galleries.length === 0) {
            galleryList.textContent = "No galleries found. Create your first gallery.";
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

            const status = document.createElement("span");
            status.textContent = gallery.published ? "Published" : "Draft";
            status.className =
                `gallery-status ${gallery.published ? "published" : "draft"}`;

            item.append(title, category, status);
            galleryList.appendChild(item);
        });

    } catch (error) {
        console.error("Dashboard loading failed:", error);
        galleryList.textContent =
            `Unable to load dashboard data: ${error.message}`;
    }
}

document.getElementById("addGalleryButton")
    .addEventListener("click", () => {
        window.location.href = "galleries.html?create=1";
    });

loadDashboard();
