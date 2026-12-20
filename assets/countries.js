
"use strict";

// ==========================================
// ELEMENTS
// ==========================================

const elBody = document.getElementById("body");
const elHtml = document.getElementById("html");

const elBtn = document.getElementById("js-btn");
const elModeImg = document.getElementById("js-modeImg");
const elModeText = document.getElementById("js-mode_text");

const elBack = document.querySelector(".js-country-back");
const elHeroItems = document.querySelector(".hero_items");
const elTemplate = document.querySelector(".js-template");

// ==========================================
// API CONFIGURATION
// ==========================================

const config = window.REST_COUNTRIES_CONFIG;

if (!config?.BASE_URL) {
    throw new Error("API configuration is missing.");
}

const API_URL = config.BASE_URL.replace(/\/$/, "");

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
// HELPER FUNCTIONS
// ==========================================

function setText(element, value) {
    if (!element) {
        return;
    }

    element.textContent =
        value !== null && value !== undefined && value !== ""
            ? value
            : "Unknown";
}

function getNativeName(nativeNames) {
    if (!nativeNames || typeof nativeNames !== "object") {
        return "Unknown";
    }

    return Object.values(nativeNames)
        .map(item => item?.common || item?.official)
        .filter(Boolean)
        .join(", ") || "Unknown";
}

function getCurrencies(currencies) {
    if (!Array.isArray(currencies)) {
        return "Unknown";
    }

    return currencies
        .map(item => item?.name)
        .filter(Boolean)
        .join(", ") || "Unknown";
}

function getLanguages(languages) {
    if (!Array.isArray(languages)) {
        return "Unknown";
    }

    return languages
        .map(item => item?.name)
        .filter(Boolean)
        .join(", ") || "Unknown";
}

// ==========================================
// FLAG HANDLING
// ==========================================

function getFlagUrl(country) {
    const name = country.names?.common?.toLowerCase();

    if (name === "abkhazia") {
        return "./assets/imgs/flag-abkhazia.svg";
    }

    const code = country.codes?.alpha_2?.toLowerCase();

    if (!code) {
        return "";
    }

    return `https://flags.restcountries.com/v5/w320/${code}.png`;
}

// ==========================================
// LOADING AND ERROR MESSAGES
// ==========================================

function showLoading() {
    if (!elHeroItems) {
        return;
    }

    elHeroItems.innerHTML = "";

    const image = document.createElement("img");

    image.src = "./assets/imgs/loading.gif";
    image.className = "hero-item_img_center";
    image.alt = "Loading country information";

    elHeroItems.appendChild(image);
}

function showMessage(message) {
    if (!elHeroItems) {
        return;
    }

    elHeroItems.innerHTML = "";

    const item = document.createElement("li");

    item.className = "hero_item";
    item.textContent = message;

    elHeroItems.appendChild(item);
}

// ==========================================
// RENDER COUNTRY DETAILS
// ==========================================

function renderCountry(country) {
    if (!elTemplate || !elHeroItems) {
        console.error("Country detail template or container is missing.");
        return;
    }

    const fragment = elTemplate.content.cloneNode(true);

    const flag = fragment.querySelector(".js-country-img");

    const countryName = country.names?.common || "Country";

    // Flag
    if (flag) {
        const flagUrl = getFlagUrl(country);

        flag.alt = `${countryName} flag`;
        flag.hidden = !flagUrl;

        if (flagUrl) {
            flag.onerror = function () {
                this.hidden = true;
            };

            flag.onload = function () {
                this.hidden = false;
            };

            flag.src = flagUrl;
        }
    }

    // Capital
    const capitals = country.capitals
        ?.map(item => item?.name)
        .filter(Boolean)
        .join(", ");

    // Population
    const population = country.population != null
        ? new Intl.NumberFormat("en-US").format(country.population)
        : "Unknown";

    // Country information
    setText(
        fragment.querySelector(".js-country-name"),
        countryName
    );

    setText(
        fragment.querySelector(".js-nativname"),
        getNativeName(country.names?.native)
    );

    setText(
        fragment.querySelector(".js-population"),
        population
    );

    setText(
        fragment.querySelector(".js-region"),
        country.region
    );

    setText(
        fragment.querySelector(".js-subregion"),
        country.subregion
    );

    setText(
        fragment.querySelector(".js-capital"),
        capitals
    );

    setText(
        fragment.querySelector(".js-domain"),
        country.tlds?.join(", ")
    );

    setText(
        fragment.querySelector(".js-currencies"),
        getCurrencies(country.currencies)
    );

    setText(
        fragment.querySelector(".js-language"),
        getLanguages(country.languages)
    );

    // Display country
    elHeroItems.replaceChildren(fragment);

    if (window.AOS) {
        AOS.refresh();
    }

    // Border countries
    renderBorders(country.borders || []);
}

// ==========================================
// BORDER COUNTRIES
// ==========================================

async function renderBorders(borderCodes) {
    const wrapper = elHeroItems?.querySelector("#js-info_wrapper");

    if (!wrapper) {
        return;
    }

    wrapper.querySelectorAll(".js-borders, .border-error")
        .forEach(item => item.remove());

    if (!borderCodes.length) {
        wrapper.style.display = "none";
        return;
    }

    wrapper.style.display = "";

    const results = await Promise.all(
        borderCodes.map(async code => {
            try {
                const url =
                    `${API_URL}/codes.alpha_3/${encodeURIComponent(code)}`;

                const result = await apiRequest(url);

                return result.data?.objects?.[0] || null;

            } catch (error) {
                console.error(`Border country ${code} error:`, error);
                return null;
            }
        })
    );

    results.filter(Boolean).forEach(country => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "hero-info_button js-borders";

        button.textContent =
            country.names?.common || "Unknown";

        button.dataset.code =
            country.codes?.alpha_3 || "";

        button.dataset.name =
            country.names?.common || "";

        wrapper.appendChild(button);
    });
}

// ==========================================
// LOAD COUNTRY
// ==========================================

async function loadCountry(code, name) {
    if (!elHeroItems) {
        return;
    }

    if (!code && !name) {
        showMessage(
            "No country selected. Please return to the homepage."
        );
        return;
    }

    showLoading();

    try {
        const url = code
            ? `${API_URL}/codes.alpha_3/${encodeURIComponent(code)}`
            : `${API_URL}/names.common/${encodeURIComponent(name)}`;

        const result = await apiRequest(url);

        const country = result.data?.objects?.[0];

        if (!country) {
            throw new Error("Country not found.");
        }

        renderCountry(country);

    } catch (error) {
        console.error("Country details error:", error);

        showMessage(
            "Unable to load country information. Please try again."
        );
    }
}

// ==========================================
// BORDER BUTTON NAVIGATION
// ==========================================

if (elHeroItems) {
    elHeroItems.addEventListener("click", event => {
        const button = event.target.closest(".js-borders");

        if (!button || !elHeroItems.contains(button)) {
            return;
        }

        const code = button.dataset.code || "";
        const name = button.dataset.name || "";

        if (!code && !name) {
            return;
        }

        localStorage.setItem("countryCode", code);
        localStorage.setItem("countryName", name);

        loadCountry(code, name);
    });
}

// ==========================================
// BACK BUTTON
// ==========================================

if (elBack) {
    elBack.addEventListener("click", event => {
        event.preventDefault();
        window.location.href = "./index.html";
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
// INITIALIZE
// ==========================================

const selectedCode = localStorage.getItem("countryCode") || "";
const selectedName = localStorage.getItem("countryName") || "";

loadCountry(selectedCode, selectedName);
