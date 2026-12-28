document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "necon_bg_anim";
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === "off") {
        document.body.classList.add("no-anim");
    }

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
});
