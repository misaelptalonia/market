import { supabase, STORAGE_BUCKET } from "./supabase-config.js";
import { RoleManager } from "./auth.js";

const genres = ["Poesía", "Relatos Cortos", "Fantasía Oscura", "Sátira"];
let literaryWorks = [];
let galleryImages = [];
let activeGenreFilter = "Todos";

const roleManager = new RoleManager(renderAll);

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[character];
    });
}

function refreshIcons() {
    window.lucide?.createIcons();
}

function showToast(message) {
    const toast = document.getElementById("toast-notification");
    document.getElementById("toast-message").textContent = message;
    toast.classList.remove("translate-y-24", "opacity-0");
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(
        () => toast.classList.add("translate-y-24", "opacity-0"),
        3500,
    );
}

function renderLiteraryWorks() {
    const container = document.getElementById("literary-container");
    const genresToRender = activeGenreFilter === "Todos" ? genres : [activeGenreFilter];

    container.innerHTML = genresToRender
        .map((genre) => {
            const works = literaryWorks
                .filter((work) => work.genre === genre)
                .sort((a, b) =>
                    (a.title || "").localeCompare(b.title || "", "es", {
                        sensitivity: "base",
                    }),
                );

            return `
                <section class="rounded-2xl border border-slate-800/90 bg-[#14161f]/70 p-6 sm:p-8">
                    <div class="mb-6 flex items-center justify-between border-b border-slate-800 pb-3">
                        <h3 class="flex items-center gap-2.5 font-alchemy text-xl font-bold text-amber-400 sm:text-2xl">
                            <i data-lucide="book-open" class="h-5 w-5"></i>${escapeHtml(genre)}
                        </h3>
                        <span class="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-400">
                            ${works.length} ${works.length === 1 ? "obra" : "obras"} (A-Z)
                        </span>
                    </div>
                    ${
                        works.length
                            ? `<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                ${works
                                    .map(
                                        (work) => `
                                            <article onclick="openReader('${escapeHtml(work.id)}')" class="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:bg-slate-800/90">
                                                <div>
                                                    <div class="mb-3 flex items-start justify-between gap-2">
                                                        <h4 class="font-alchemy text-lg font-bold text-slate-100 transition group-hover:text-amber-300">${escapeHtml(work.title)}</h4>
                                                        ${
                                                            roleManager.isAdmin()
                                                                ? `<button type="button" onclick="deleteText('${escapeHtml(work.id)}', event)" aria-label="Eliminar obra" class="rounded-lg p-1.5 text-rose-400 transition hover:bg-rose-500/20"><i data-lucide="trash-2" class="h-4 w-4"></i></button>`
                                                                : ""
                                                        }
                                                    </div>
                                                    <p class="font-literary text-sm leading-relaxed text-slate-400">"${escapeHtml((work.content || "").slice(0, 135))}${(work.content || "").length > 135 ? "…" : ""}"</p>
                                                </div>
                                                <div class="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs font-medium text-amber-400/80">
                                                    <span>Leer manuscrito</span>
                                                    <i data-lucide="arrow-up-right" class="h-4 w-4"></i>
                                                </div>
                                            </article>
                                        `,
                                    )
                                    .join("")}
                            </div>`
                            : '<p class="text-sm italic text-slate-500">Aún no hay manuscritos publicados en este género.</p>'
                    }
                </section>
            `;
        })
        .join("");

    refreshIcons();
}

function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    const sortedImages = [...galleryImages].sort((a, b) =>
        (a.title || "").localeCompare(b.title || "", "es", { sensitivity: "base" }),
    );

    grid.innerHTML = sortedImages
        .map(
            (image) => `
                <article class="group relative overflow-hidden rounded-2xl border border-slate-800 bg-[#14161f] shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40">
                    ${
                        roleManager.isAdmin()
                            ? `<button type="button" onclick="deleteImage('${escapeHtml(image.id)}', event)" aria-label="Eliminar imagen" class="absolute right-3 top-3 z-10 rounded-lg bg-black/70 p-2 text-rose-400 transition hover:bg-rose-600 hover:text-white"><i data-lucide="trash-2" class="h-4 w-4"></i></button>`
                            : ""
                    }
                    <button type="button" onclick="openLightbox('${escapeHtml(image.id)}')" class="block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-slate-900 text-left">
                        <img src="${escapeHtml(image.url)}" alt="${escapeHtml(image.title)}" loading="lazy" onerror="this.src='https://placehold.co/800x600/14161f/d4af37?text=Obra+Visual'" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105">
                    </button>
                    <div class="p-5">
                        <h3 class="font-alchemy text-lg font-bold text-amber-100">${escapeHtml(image.title)}</h3>
                        <p class="mt-1 text-xs text-slate-400 sm:text-sm">${escapeHtml(image.description)}</p>
                    </div>
                </article>
            `,
        )
        .join("");
    refreshIcons();
}

function renderAll() {
    const badge = document.getElementById("role-badge");
    badge.innerHTML = roleManager.isAdmin()
        ? '<i data-lucide="crown" class="h-3.5 w-3.5 text-amber-400"></i> Perfil: Administrador'
        : '<i data-lucide="eye" class="h-3.5 w-3.5 text-sky-400"></i> Perfil: Visitante';
    badge.className = roleManager.isAdmin()
        ? "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40"
        : "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700";

    document.getElementById("role-action-btn").textContent = roleManager.isAdmin()
        ? "Cerrar Admin"
        : "Acceso Admin";
    document
        .getElementById("admin-text-controls")
        .classList.toggle("hidden", !roleManager.isAdmin());
    document
        .getElementById("admin-gallery-controls")
        .classList.toggle("hidden", !roleManager.isAdmin());
    renderLiteraryWorks();
    renderGallery();
    refreshIcons();
}

async function loadContent() {
    const [worksResult, imagesResult] = await Promise.all([
        supabase.from("literary_works").select("*"),
        supabase.from("gallery_images").select("*"),
    ]);

    if (worksResult.error) throw worksResult.error;
    if (imagesResult.error) throw imagesResult.error;

    literaryWorks = worksResult.data || [];
    galleryImages = imagesResult.data || [];
    renderLiteraryWorks();
    renderGallery();
}

async function bootstrapApp() {
    try {
        await roleManager.initialize();
        await loadContent();
    } catch (error) {
        console.error("No se pudo inicializar Supabase:", error);
        document.getElementById("literary-container").innerHTML =
            '<p class="text-rose-300">No se pudo cargar el contenido. Revisa la configuración y las políticas de Supabase.</p>';
        document.getElementById("gallery-grid").innerHTML =
            '<p class="col-span-full text-rose-300">No se pudo cargar la galería. Revisa la configuración y las políticas de Supabase.</p>';
        showToast("No se pudo conectar con Supabase. Revisa la consola.");
    }
}

window.toggleRoleModal = async () => {
    if (roleManager.isAdmin()) {
        try {
            await roleManager.logout();
            showToast("Sesión cerrada.");
        } catch (error) {
            console.error("No se pudo cerrar la sesión:", error);
            showToast("No se pudo cerrar la sesión.");
        }
    } else {
        window.openModal("auth-modal");
    }
};

window.handleAdminLogin = async (event) => {
    event.preventDefault();
    const email = document.getElementById("admin-email-input").value.trim();
    const password = document.getElementById("admin-password-input").value;

    try {
        const isAdmin = await roleManager.login(email, password);
        if (!isAdmin) {
            showToast("La cuenta no tiene permisos de administrador.");
            return;
        }

        event.target.reset();
        window.closeModal("auth-modal");
        showToast("Bienvenido, Administrador.");
    } catch (error) {
        console.error("Error al iniciar sesión:", error);
        showToast("No se pudo iniciar sesión. Revisa el correo y la contraseña.");
    }
};

window.handleAddText = async (event) => {
    event.preventDefault();
    if (!roleManager.isAdmin()) return;

    const title = document.getElementById("new-text-title").value.trim();
    const genre = document.getElementById("new-text-genre").value;
    const content = document.getElementById("new-text-body").value.trim();
    if (!title || !content) return;

    const { data, error } = await supabase
        .from("literary_works")
        .insert({ title, genre, content })
        .select()
        .single();

    if (error) {
        console.error("Error al guardar el manuscrito:", error);
        showToast("No se pudo guardar el manuscrito.");
        return;
    }

    literaryWorks.push(data);
    event.target.reset();
    window.closeModal("upload-text-modal");
    renderLiteraryWorks();
    showToast(`"${title}" publicado y ordenado en ${genre}.`);
};

window.deleteText = async (id, event) => {
    event.stopPropagation();
    if (!roleManager.isAdmin()) return;

    const { error } = await supabase.from("literary_works").delete().eq("id", id);
    if (error) {
        console.error("Error al eliminar el manuscrito:", error);
        showToast("No se pudo eliminar el manuscrito.");
        return;
    }

    literaryWorks = literaryWorks.filter((work) => work.id !== id);
    renderLiteraryWorks();
    showToast("Manuscrito eliminado.");
};

window.handleAddImage = async (event) => {
    event.preventDefault();
    if (!roleManager.isAdmin()) return;

    const title = document.getElementById("new-img-title").value.trim();
    const description = document.getElementById("new-img-desc").value.trim();
    const file = document.getElementById("new-img-file").files[0];
    const externalUrl = document.getElementById("new-img-url").value.trim();
    if (!title || !description || (!file && !externalUrl)) {
        showToast("Completa los datos y selecciona un archivo o una URL.");
        return;
    }
    if (file && (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024)) {
        showToast("Selecciona una imagen de hasta 10 MB.");
        return;
    }

    let storagePath = null;
    try {
        let url = externalUrl;
        if (file) {
            showToast("Subiendo imagen a Supabase Storage...");
            const extension = file.name.split(".").pop().replace(/[^a-zA-Z0-9]/g, "") || "img";
            storagePath = `${crypto.randomUUID()}.${extension}`;
            const { error: uploadError } = await supabase.storage
                .from(STORAGE_BUCKET)
                .upload(storagePath, file, {
                    cacheControl: "3600",
                    contentType: file.type,
                    upsert: false,
                });
            if (uploadError) throw uploadError;
            url = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath).data.publicUrl;
        }

        const { data, error } = await supabase
            .from("gallery_images")
            .insert({ title, description, url, storage_path: storagePath })
            .select()
            .single();
        if (error) throw error;

        galleryImages.push(data);
        event.target.reset();
        window.closeModal("upload-image-modal");
        renderGallery();
        showToast(`Imagen "${title}" añadida a la galería.`);
    } catch (error) {
        console.error("Error al subir la imagen:", error);
        if (storagePath) {
            const { error: cleanupError } = await supabase.storage
                .from(STORAGE_BUCKET)
                .remove([storagePath]);
            if (cleanupError) {
                console.error("No se pudo limpiar el archivo que falló al registrar:", cleanupError);
            }
        }
        showToast("No se pudo subir la imagen. Revisa los permisos de Supabase.");
    }
};

window.deleteImage = async (id, event) => {
    event.stopPropagation();
    if (!roleManager.isAdmin()) return;

    const image = galleryImages.find((item) => item.id === id);
    const { error: deleteError } = await supabase.from("gallery_images").delete().eq("id", id);
    if (deleteError) {
        console.error("Error al eliminar la imagen:", deleteError);
        showToast("No se pudo eliminar la imagen.");
        return;
    }

    galleryImages = galleryImages.filter((item) => item.id !== id);
    renderGallery();
    if (image?.storage_path) {
        const { error: storageError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .remove([image.storage_path]);
        if (storageError) {
            console.error("La imagen se quitó de la galería, pero no de Storage:", storageError);
            showToast("La imagen se quitó de la galería, pero quedó un archivo en Storage.");
            return;
        }
    }
    showToast("Imagen eliminada.");
};

window.switchView = (viewName) => {
    const showGallery = viewName === "gallery";
    document.getElementById("view-home").classList.toggle("hidden", showGallery);
    document.getElementById("view-gallery").classList.toggle("hidden", !showGallery);

    const navHome = document.getElementById("nav-home");
    const navGallery = document.getElementById("nav-gallery");
    navHome.className = showGallery
        ? "nav-btn px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-amber-300 hover:bg-white/5 transition"
        : "nav-btn px-3 py-2 rounded-lg text-sm font-medium text-amber-400 bg-amber-500/10 transition";
    navGallery.className = showGallery
        ? "nav-btn px-3 py-2 rounded-lg text-sm font-medium text-amber-400 bg-amber-500/10 transition"
        : "nav-btn px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-amber-300 hover:bg-white/5 transition";
    window.scrollTo({ top: 0, behavior: "smooth" });
};

window.filterGenre = (genre) => {
    activeGenreFilter = genre;
    document.querySelectorAll(".genre-pill").forEach((button) => {
        const selected = button.dataset.genre === genre;
        button.className = selected
            ? "genre-pill active px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-amber-500 text-slate-950 transition"
            : "genre-pill px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-slate-900 text-slate-300 border border-slate-700 hover:border-amber-500/50 transition";
    });
    renderLiteraryWorks();
};

window.openReader = (id) => {
    const work = literaryWorks.find((item) => item.id === id);
    if (!work) return;
    document.getElementById("reader-genre").textContent = work.genre;
    document.getElementById("reader-title").textContent = work.title;
    document.getElementById("reader-content").textContent = work.content;
    window.openModal("reader-modal");
};

window.openLightbox = (id) => {
    const image = galleryImages.find((item) => item.id === id);
    if (!image) return;
    document.getElementById("lightbox-img").src = image.url;
    document.getElementById("lightbox-title").textContent = image.title;
    document.getElementById("lightbox-desc").textContent = image.description;
    window.openModal("lightbox-modal");
};

window.openModal = (modalId) => {
    const modal = document.getElementById(modalId);
    modal.classList.remove("hidden");
    modal.classList.add("flex");
};

window.closeModal = (modalId) => {
    const modal = document.getElementById(modalId);
    modal.classList.add("hidden");
    modal.classList.remove("flex");
};

window.addEventListener("load", () => {
    refreshIcons();
    bootstrapApp();
});
