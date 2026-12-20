
"use strict";

// ==========================================
// ELEMENTS
// ==========================================

const elForm = document.querySelector(".js-form");
const elSearch = document.querySelector(".js-search-inp");
const elSelect = document.querySelector(".js-country-select");

const elBody = document.getElementById("body");
const elHtml = document.getElementById("html");

const elRenderList = document.querySelector(".js-render-list");
const elTemplate = document.querySelector(".js-template")?.content;

const elBtn = document.getElementById("js-btn");
const elModeImg = document.getElementById("js-modeImg");
const elModeText = document.getElementById("js-mode_text");
const elLoading = document.getElementById("js-loading");

// ==========================================
// API CONFIGURATION
// ==========================================

const config = window.REST_COUNTRIES_CONFIG;

if (!config?.BASE_URL) {
    throw new Error("API configuration is missing.");
}

const API_URL = config.BASE_URL.replace(/\/$/, "");

const PAGE_SIZE = 20;
const DISPLAY_SIZE = 20;
const PARALLEL_REQUESTS = 3;

const numberFormatter = new Intl.NumberFormat("en-US");

let allCountries = [];
let displayedCount = 0;
let totalCountries = 254;

let isLoading = false;
let allDataLoaded = false;
let backgroundLoadPromise = null;

// ==========================================
// API REQUEST
// ==========================================

async function apiRequest(url) {
    const response = await fetch(url);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.errors?.[0]?.message ||
            result.error ||
            `API request failed: ${response.status}`
        );
    }

    return result;
}

// ==========================================
// LOADING INDICATOR
// ==========================================

function setLoading(show) {
    if (elLoading) {
        elLoading.style.display = show ? "block" : "none";
    }
}

// ==========================================
// FETCH ONE PAGE
// ==========================================

async function fetchPage(offset) {
    const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(offset)
    });

    const result = await apiRequest(
        `${API_URL}?${params.toString()}`
    );

    const objects = result.data?.objects || [];

    if (result.data?.meta?.total != null) {
        totalCountries = result.data.meta.total;
    }

    return objects;
}

// ==========================================
// CHECK ACTIVE FILTERS
// ==========================================

function hasActiveFilter() {
    const searchValue = elSearch?.value.trim() || "";
    const regionValue = elSelect?.value.toLowerCase() || "";

    return Boolean(
        searchValue ||
        (regionValue && regionValue !== "all")
    );
}

// ==========================================
// LOAD REMAINING COUNTRIES IN BACKGROUND
// ==========================================

async function loadAllCountries() {
    if (allDataLoaded) return;

    if (backgroundLoadPromise) {
        return backgroundLoadPromise;
    }

    backgroundLoadPromise = (async () => {
        while (allCountries.length < totalCountries) {
            const offsets = [];

            for (
                let i = 0;
                i < PARALLEL_REQUESTS &&
                allCountries.length + i * PAGE_SIZE < totalCountries;
                i++
            ) {
                offsets.push(
                    allCountries.length + i * PAGE_SIZE
                );
            }

            if (offsets.length === 0) break;

            const pages = await Promise.all(
                offsets.map(offset => fetchPage(offset))
            );

            pages.forEach(page => {
                allCountries.push(...page);
            });

            // Update search results as more data arrives.
            if (hasActiveFilter()) {
                filterCountries(false);
            }
        }

        allDataLoaded = true;

        // Continue infinite scrolling if the user is near the bottom.
        loadMoreOnScroll();
    })();

    try {
        await backgroundLoadPromise;
    } finally {
        backgroundLoadPromise = null;
    }
}

// ==========================================
// FLAG URL
// ==========================================

function getFlagUrl(country) {
    const name = country.names?.common?.toLowerCase();

    if (name === "abkhazia") {
        return "./assets/imgs/flag-abkhazia.svg";
    }

    const code = country.codes?.alpha_2?.toLowerCase();

    if (!code) return "";

    return `https://flags.restcountries.com/v5/w320/${code}.png`;
}

// ==========================================
// RENDER COUNTRIES
// ==========================================

function renderList(countries, append = false) {
    if (!elRenderList || !elTemplate) return;

    if (!append) {
        elRenderList.innerHTML = "";
    }

    if (countries.length === 0 && !append) {
        const message = document.createElement("li");

        message.className = "no-results";
        message.textContent = "No countries found.";

        elRenderList.appendChild(message);
        return;
    }

    const fragment = document.createDocumentFragment();

    countries.forEach(country => {
        const clone = elTemplate.cloneNode(true);

        const card = clone.querySelector(".item");
        const img = clone.querySelector(".js-country-img");

        const name = country.names?.common || "Unknown";
        const code = country.codes?.alpha_3 || "";

        // Flag image optimization
        if (img) {
            const flagUrl = getFlagUrl(country);

            img.alt = `${name} flag`;
            img.hidden = !flagUrl;
            img.loading = "lazy";
            img.decoding = "async";

            if (flagUrl) {
                img.onerror = function () {
                    this.hidden = true;
                };

                img.src = flagUrl;
            }
        }

        const nameElement =
            clone.querySelector(".js-country-name");

        if (nameElement) {
            nameElement.textContent = name;
        }

        const populationElement =
            clone.querySelector(".js-country-population");

        if (populationElement) {
            populationElement.textContent =
                country.population != null
                    ? numberFormatter.format(country.population)
                    : "Unknown";
        }

        const regionElement =
            clone.querySelector(".js-country-region");

        if (regionElement) {
            regionElement.textContent =
                country.region || "Unknown";
        }

        const capitalElement =
            clone.querySelector(".js-country-capital");

        if (capitalElement) {
            capitalElement.textContent =
                country.capitals
                    ?.map(item => item?.name)
                    .filter(Boolean)
                    .join(", ") || "Unknown";
        }

        if (card) {
            card.dataset.code = code;
            card.dataset.name = name;
        }

        fragment.appendChild(clone);
    });

    elRenderList.appendChild(fragment);
}

// ==========================================
// SEARCH AND REGION FILTER
// ==========================================

function getFilteredCountries() {
    const searchValue =
        elSearch?.value.trim().toLowerCase() || "";

    const regionValue =
        elSelect?.value.toLowerCase() || "";

    const regionMap = {
        africa: "Africa",
        america: "Americas",
        asia: "Asia",
        europe: "Europe",
        antarctic: "Antarctic",
        oceania: "Oceania"
    };

    return allCountries.filter(country => {
        const commonName =
            country.names?.common?.toLowerCase() || "";

        const officialName =
            country.names?.official?.toLowerCase() || "";

        const matchesSearch =
            commonName.includes(searchValue) ||
            officialName.includes(searchValue);

        const matchesRegion =
            !regionMap[regionValue] ||
            country.region === regionMap[regionValue];

        return matchesSearch && matchesRegion;
    });
}

function filterCountries(loadBackground = true) {
    const filtered = getFilteredCountries();

    displayedCount = filtered.length;

    renderList(filtered);

    if (loadBackground && !allDataLoaded) {
        loadAllCountries().catch(error => {
            console.error("Background loading error:", error);
        });
    }
}

// ==========================================
// EVENT LISTENERS
// ==========================================

if (elForm) {
    elForm.addEventListener("submit", event => {
        event.preventDefault();
        filterCountries();
    });
}

if (elSearch) {
    elSearch.addEventListener("input", () => {
        filterCountries();
    });
}

if (elSelect) {
    elSelect.addEventListener("change", () => {
        filterCountries();
    });
}

// ==========================================
// INFINITE SCROLL
// ==========================================

function loadMoreOnScroll() {
    if (
        isLoading ||
        hasActiveFilter() ||
        !allDataLoaded
    ) {
        return;
    }

    const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 500;

    if (!nearBottom) return;

    const nextCountries = allCountries.slice(
        displayedCount,
        displayedCount + DISPLAY_SIZE
    );

    if (nextCountries.length === 0) return;

    isLoading = true;
    setLoading(true);

    renderList(nextCountries, true);

    displayedCount += nextCountries.length;

    isLoading = false;
    setLoading(false);
}

window.addEventListener("scroll", loadMoreOnScroll, {
    passive: true
});

// ==========================================
// COUNTRY CARD NAVIGATION
// ==========================================

if (elRenderList) {
    elRenderList.addEventListener("click", event => {
        const card = event.target.closest(".item");

        if (!card || !elRenderList.contains(card)) {
            return;
        }

        const code = card.dataset.code || "";
        const name = card.dataset.name || "";

        if (!code && !name) return;

        localStorage.setItem("countryCode", code);
        localStorage.setItem("countryName", name);

        window.location.href = "./countries.html";
    });
}

// ==========================================
// DARK MODE
// ==========================================

let modeData = localStorage.getItem("data") === "true";

function updateDarkMode() {
    if (elBody) {
        elBody.classList.toggle("active", modeData);
    }

    if (elHtml) {
        elHtml.style.colorScheme = modeData ? "dark" : "light";
    }

    if (elModeImg) {
        elModeImg.src = modeData
            ? "./assets/imgs/moon_dark.svg"
            : "./assets/imgs/moon_light.svg";
    }

    if (elModeText) {
        elModeText.textContent = modeData
            ? "Light mode"
            : "Dark mode";
    }
}

updateDarkMode();

if (elBtn) {
    elBtn.addEventListener("click", event => {
        event.preventDefault();

        modeData = !modeData;

        localStorage.setItem("data", String(modeData));

        updateDarkMode();
    });
}

// ==========================================
// ERROR HANDLING
// ==========================================

function showError() {
    setLoading(false);

    if (!elRenderList) return;

    elRenderList.innerHTML = "";

    const message = document.createElement("li");

    message.className = "no-results";
    message.textContent = "Unable to load countries. ";

    const retry = document.createElement("button");

    retry.type = "button";
    retry.textContent = "Try again";

    retry.addEventListener("click", getData);

    message.appendChild(retry);
    elRenderList.appendChild(message);
}

// ==========================================
// INITIALIZE
// ==========================================

async function getData() {
    try {
        allCountries = [];
        displayedCount = 0;
        totalCountries = 254;

        allDataLoaded = false;
        backgroundLoadPromise = null;
        isLoading = false;

        if (elRenderList) {
            elRenderList.innerHTML = "";
        }

        setLoading(true);

        // Fetch only the first 20 countries.
        const firstPage = await fetchPage(0);

        allCountries = firstPage;

        // Display them immediately.
        renderList(firstPage);

        displayedCount = firstPage.length;

        setLoading(false);

        // Fetch the remaining countries in the background.
        loadAllCountries().catch(error => {
            console.error(
                "Unable to load remaining countries:",
                error
            );
        });

    } catch (error) {
        console.error("Countries API error:", error);
        showError();
    }
}

getData();
