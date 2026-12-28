document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "necon_bg_anim";
    const RATE_CACHE_KEY = "necon_fx_cache";
    const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 ore

    if (localStorage.getItem(STORAGE_KEY) === "off") {
        document.body.classList.add("no-anim");
    }

    // --- 1. BUTON TOGGLE ANIMAȚIE (colț dreapta-jos) ---
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "anim-toggle";
    btn.setAttribute("aria-label", "Activează sau oprește animația de fundal");

    const dot = document.createElement("span");
    dot.className = "anim-dot";

    const label = document.createElement("span");

    function updateLabel() {
        const isOff = document.body.classList.contains("no-anim");
        label.textContent = isOff ? "Animație: OPRITĂ" : "Animație: PORNITĂ";
        btn.setAttribute("aria-pressed", String(!isOff));
    }

    btn.appendChild(dot);
    btn.appendChild(label);
    updateLabel();

    btn.addEventListener("click", () => {
        document.body.classList.toggle("no-anim");
        const isOff = document.body.classList.contains("no-anim");
        localStorage.setItem(STORAGE_KEY, isOff ? "off" : "on");
        updateLabel();
    });

    document.body.appendChild(btn);

    // --- 2. INJECTARE WIDGET-URI ÎN HEADER (Stânga: Ceas RO, Dreapta: USD/EUR) ---
    const header = document.querySelector("header");
    if (!header) return;

    const clockWidget = document.createElement("div");
    clockWidget.className = "header-widget header-widget-left";
    clockWidget.innerHTML = `
        <div class="hw-group">
            <span class="hw-label">ROMÂNIA</span>
            <span class="hw-value hw-time" id="ro-time">--:--:--</span>
        </div>
        <div class="hw-divider"></div>
        <div class="hw-group">
            <span class="hw-label">AZI</span>
            <span class="hw-value" id="ro-date">--</span>
        </div>
    `;

    const fxWidget = document.createElement("div");
    fxWidget.className = "header-widget header-widget-right";
    fxWidget.innerHTML = `
        <div class="hw-group">
            <span class="hw-label">USD · RON</span>
            <span class="hw-value hw-accent" id="fx-usd">--</span>
        </div>
        <div class="hw-divider"></div>
        <div class="hw-group">
            <span class="hw-label">EUR · RON</span>
            <span class="hw-value hw-accent" id="fx-eur">--</span>
        </div>
    `;

    header.appendChild(clockWidget);
    header.appendChild(fxWidget);

    // Actualizare ceas (ora României)
    const timeEl = document.getElementById("ro-time");
    const dateEl = document.getElementById("ro-date");

    const timeFmt = new Intl.DateTimeFormat("ro-RO", {
        timeZone: "Europe/Bucharest",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });

    const dateFmt = new Intl.DateTimeFormat("ro-RO", {
        timeZone: "Europe/Bucharest",
        weekday: "short",
        day: "numeric",
        month: "short"
    });

    function tick() {
        const now = new Date();
        if (timeEl) timeEl.textContent = timeFmt.format(now);
        if (dateEl) dateEl.textContent = dateFmt.format(now);
    }

    tick();
    setInterval(tick, 1000);

    // Actualizare curs valutar USD/RON și EUR/RON
    const usdEl = document.getElementById("fx-usd");
    const eurEl = document.getElementById("fx-eur");

    function renderRates(usd, eur) {
        if (usdEl) usdEl.textContent = usd.toFixed(4).replace(".", ",");
        if (eurEl) eurEl.textContent = eur.toFixed(4).replace(".", ",");
    }

    async function loadRates() {
        try {
            const cachedRaw = localStorage.getItem(RATE_CACHE_KEY);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                if (Date.now() - cached.ts < CACHE_TTL && cached.usd && cached.eur) {
                    renderRates(cached.usd, cached.eur);
                    return;
                }
            }

            const res = await fetch("https://open.er-api.com/v6/latest/RON");
            if (!res.ok) throw new Error("FX fetch failed");
            const data = await res.json();

            const usd = 1 / data.rates.USD;
            const eur = 1 / data.rates.EUR;

            renderRates(usd, eur);
            localStorage.setItem(RATE_CACHE_KEY, JSON.stringify({ usd, eur, ts: Date.now() }));
        } catch (err) {
            // Fallback discret dacă API-ul nu răspunde
            renderRates(4.7500, 4.9770);
        }
    }

    loadRates();
});
