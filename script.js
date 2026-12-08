document.addEventListener("DOMContentLoaded", () => {
    const tabButtons = document.querySelectorAll("[data-tab]");
    const tabPanels = document.querySelectorAll(".tab-panel");
    const menuToggle = document.getElementById("menu-toggle");
    const mobileMenu = document.getElementById("mobile-menu");
    const dropdownWrappers = document.querySelectorAll(".navbar-dropdown");
    const scrollTopBtn = document.getElementById("scroll-top-btn");

    // =========================================================
    // 1. NAVEGACIÓN POR PESTAÑAS Y MENÚS DESPLEGABLES
    // =========================================================
    function closeAllDropdowns(exceptWrapper = null) {
        dropdownWrappers.forEach((wrapper) => {
            if (wrapper === exceptWrapper) return;
            wrapper.classList.remove("is-open");
            const trigger = wrapper.querySelector(".dropdown-trigger");
            if (trigger) trigger.setAttribute("aria-expanded", "false");
        });
    }

    function syncDropdownTriggers(tabName) {
        dropdownWrappers.forEach((wrapper) => {
            const trigger = wrapper.querySelector(".dropdown-trigger");
            if (!trigger) return;
            const hasActiveChild = Boolean(wrapper.querySelector(`[data-tab="${tabName}"]`));
            trigger.classList.toggle("is-active", hasActiveChild);
        });
    }

    function activateTab(tabName) {
        if (!tabName) return;
        const targetPanel = document.getElementById(`tab-${tabName}`);
        if (!targetPanel) return;

        tabPanels.forEach((panel) => {
            const isTarget = panel === targetPanel;
            panel.hidden = !isTarget;
            panel.classList.toggle("active", isTarget);
        });

        tabButtons.forEach((btn) => {
            if (btn.classList.contains("tab-brand-btn") || btn.classList.contains("quick-tab-btn")) return;
            const isTarget = btn.dataset.tab === tabName;
            btn.classList.toggle("active", isTarget);
            btn.classList.toggle("is-active", isTarget);
            if (btn.hasAttribute("aria-selected")) {
                btn.setAttribute("aria-selected", String(isTarget));
            }
        });

        syncDropdownTriggers(tabName);
        closeAllDropdowns(null);

        if (mobileMenu && mobileMenu.classList.contains("is-open")) {
            mobileMenu.classList.remove("is-open");
            if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    window.activateTab = activateTab;

    tabButtons.forEach((btn) => {
        btn.addEventListener("click", (event) => {
            const targetTab = btn.getAttribute("data-tab");
            if (!targetTab) return;
            if (btn.classList.contains("dropdown-item")) {
                event.stopPropagation();
            }
            activateTab(targetTab);
        });
    });

    dropdownWrappers.forEach((wrapper) => {
        const trigger = wrapper.querySelector(".dropdown-trigger");
        if (!trigger) return;

        trigger.addEventListener("click", (event) => {
            event.stopPropagation();
            const willOpen = !wrapper.classList.contains("is-open");
            closeAllDropdowns(willOpen ? wrapper : null);
            wrapper.classList.toggle("is-open", willOpen);
            trigger.setAttribute("aria-expanded", String(willOpen));
        });
    });

    document.addEventListener("click", () => closeAllDropdowns(null));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeAllDropdowns(null);
            closeLightbox();
        }
    });

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener("click", () => {
            const isOpen = mobileMenu.classList.toggle("is-open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // =========================================================
    // 2. CONTADORES ANIMADOS EN EL HERO DE INICIO
    // =========================================================
    const counters = document.querySelectorAll(".counter-num");
    counters.forEach((counter) => {
        const target = Number(counter.dataset.target || 0);
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 28));
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                counter.textContent = String(target);
                clearInterval(timer);
            } else {
                counter.textContent = String(current);
            }
        }, 35);
    });

    // =========================================================
    // 3. INVENTARIO INTERACTIVO: FILTROS + TARJETAS RÁPIDAS
    // =========================================================
    const searchInput = document.getElementById("inv-search-input");
    const sedeSelect = document.getElementById("inv-filter-sede");
    const estadoSelect = document.getElementById("inv-filter-estado");
    const invResetBtn = document.getElementById("inv-reset-btn");
    const invCounter = document.getElementById("inv-counter");
    const invRows = document.querySelectorAll("#inv-table tbody tr");
    const quickEstadoChips = document.querySelectorAll("[data-quick-estado]");

    function syncQuickChips(estadoVal) {
        quickEstadoChips.forEach((chip) => {
            chip.classList.toggle("is-selected", chip.dataset.quickEstado === estadoVal);
        });
    }

    function filterInventory() {
        if (!invRows.length) return;
        const term = (searchInput?.value || "").toLowerCase().trim();
        const sedeVal = sedeSelect?.value || "all";
        const estadoVal = estadoSelect?.value || "all";
        let visibleCount = 0;

        invRows.forEach((row) => {
            const text = row.textContent.toLowerCase();
            const matchText = !term || text.includes(term);
            const matchSede = sedeVal === "all" || row.dataset.sede === sedeVal;
            const matchEstado = estadoVal === "all" || row.dataset.estado === estadoVal;

            const show = matchText && matchSede && matchEstado;
            row.style.display = show ? "" : "none";
            if (show) visibleCount++;
        });

        if (invCounter) {
            invCounter.textContent = `Mostrando ${visibleCount} de ${invRows.length} equipos`;
        }
        syncQuickChips(estadoVal);
    }

    searchInput?.addEventListener("input", filterInventory);
    sedeSelect?.addEventListener("change", filterInventory);
    estadoSelect?.addEventListener("change", filterInventory);

    quickEstadoChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            if (!estadoSelect) return;
            estadoSelect.value = chip.dataset.quickEstado || "all";
            filterInventory();
        });
    });

    invResetBtn?.addEventListener("click", () => {
        if (searchInput) searchInput.value = "";
        if (sedeSelect) sedeSelect.value = "all";
        if (estadoSelect) estadoSelect.value = "all";
        filterInventory();
    });

    // =========================================================
    // 4. SLA INTERACTIVO: FILTROS
    // =========================================================
    const slaSearchInput = document.getElementById("sla-search-input");
    const slaCategoriaSelect = document.getElementById("sla-filter-categoria");
    const slaPrioridadSelect = document.getElementById("sla-filter-prioridad");
    const slaResetBtn = document.getElementById("sla-reset-btn");
    const slaCounter = document.getElementById("sla-counter");
    const slaRows = document.querySelectorAll("#sla-table tbody tr");

    function filterSla() {
        if (!slaRows.length) return;
        const term = (slaSearchInput?.value || "").toLowerCase().trim();
        const catVal = slaCategoriaSelect?.value || "all";
        const prioVal = slaPrioridadSelect?.value || "all";
        let visibleCount = 0;

        slaRows.forEach((row) => {
            const text = row.textContent.toLowerCase();
            const matchText = !term || text.includes(term);
            const matchCat = catVal === "all" || row.dataset.categoria === catVal;
            const matchPrio = prioVal === "all" || row.dataset.prioridad === prioVal;

            const show = matchText && matchCat && matchPrio;
            row.style.display = show ? "" : "none";
            if (show) visibleCount++;
        });

        if (slaCounter) {
            slaCounter.textContent = `Mostrando ${visibleCount} de ${slaRows.length} acuerdos SLA`;
        }
    }

    slaSearchInput?.addEventListener("input", filterSla);
    slaCategoriaSelect?.addEventListener("change", filterSla);
    slaPrioridadSelect?.addEventListener("change", filterSla);

    slaResetBtn?.addEventListener("click", () => {
        if (slaSearchInput) slaSearchInput.value = "";
        if (slaCategoriaSelect) slaCategoriaSelect.value = "all";
        if (slaPrioridadSelect) slaPrioridadSelect.value = "all";
        filterSla();
    });

    // =========================================================
    // 5. ARRASTRE HORIZONTAL (DRAG-TO-SCROLL) EN TODAS LAS TABLAS
    // =========================================================
    function enableDragScroll(boxId) {
        const box = document.getElementById(boxId);
        if (!box) return;

        let isDown = false;
        let startX = 0;
        let scrollLeft = 0;

        box.addEventListener("mousedown", (e) => {
            if (e.button !== 0) return;
            isDown = true;
            box.classList.add("is-dragging");
            startX = e.pageX - box.offsetLeft;
            scrollLeft = box.scrollLeft;
        });

        box.addEventListener("mouseleave", () => {
            isDown = false;
            box.classList.remove("is-dragging");
        });

        box.addEventListener("mouseup", () => {
            isDown = false;
            box.classList.remove("is-dragging");
        });

        box.addEventListener("mousemove", (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - box.offsetLeft;
            const walk = (x - startX) * 1.5;
            box.scrollLeft = scrollLeft - walk;
        });
    }

    [
        "inv-scroll-box",
        "a1-scroll-box",
        "a2-scroll-box",
        "b1-scroll-box",
        "b2-scroll-box",
        "soporte-1-1-scroll-box",
        "soporte-1-3-scroll-box",
        "sla-scroll-box",
        "stats-scroll-box",
        "sd2-criterios-scroll-box"
    ].forEach(enableDragScroll);

    // =========================================================
    // 6. LIGHTBOX PARA AMPLIAR ORGANIGRAMA, DECÁLOGO E INFOGRAFÍAS
    // =========================================================
    const lightbox = document.getElementById("image-lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxClose = document.getElementById("lightbox-close");
    const zoomableImages = document.querySelectorAll(".zoomable-img");

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.hidden = true;
        if (lightboxImg) lightboxImg.src = "";
    }

    zoomableImages.forEach((img) => {
        img.addEventListener("click", () => {
            if (!lightbox || !lightboxImg) return;
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            if (lightboxCaption) lightboxCaption.textContent = img.alt;
            lightbox.hidden = false;
        });
    });

    lightboxClose?.addEventListener("click", closeLightbox);
    lightbox?.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // =========================================================
    // 7. BOTÓN FLOTANTE VOLVER ARRIBA
    // =========================================================
    if (scrollTopBtn) {
        window.addEventListener("scroll", () => {
            scrollTopBtn.classList.toggle("is-visible", window.scrollY > 280);
        });

        scrollTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
});
