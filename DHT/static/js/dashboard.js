async function loadLatest() {
    try {
        const res = await fetch("/latest/");
        const data = await res.json();

        document.getElementById("tempValue").textContent = data.temperature + " °C";
        document.getElementById("humValue").textContent = data.humidity + " %";

        const date = new Date(data.timestamp);
        const diffSec = Math.round((Date.now() - date) / 1000);

        const label = "il y a : " + diffSec + " secondes (" + date.toLocaleTimeString() + ")";

        document.getElementById("tempTime").textContent = label;
        document.getElementById("humTime").textContent = label;

        const lastUpdate = document.getElementById("lastUpdateLabel");
        if (lastUpdate) {
            lastUpdate.textContent = date.toLocaleString();
        }

    } catch (e) {
        console.log("Erreur API :", e);
    }
}

async function sendManualMeasure() {
    const tempInput = document.getElementById("manualTemp");
    const humInput = document.getElementById("manualHum");

    if (!tempInput || !humInput) return;

    const temp = parseFloat(tempInput.value);
    const hum = parseFloat(humInput.value);

    if (Number.isNaN(temp) || Number.isNaN(hum)) {
        alert("Merci de saisir une température et une humidité valides.");
        return;
    }

    try {
        const res = await fetch("/api/post/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ temp, hum }),
        });

        if (!res.ok) {
            console.error("Erreur API /api/post/:", await res.text());
            alert("Erreur lors de l'envoi de la mesure.");
            return;
        }

        alert("Mesure envoyée avec succès !");
        await loadLatest();
    } catch (e) {
        console.log("Erreur lors de l'envoi manuel :", e);
        alert("Erreur réseau lors de l'envoi.");
    }
}

async function loadStatus() {
    try {
        const res = await fetch("/status/");
        if (!res.ok) {
            console.error("Erreur API /status/:", res.status);
            return;
        }
        const data = await res.json();

        // Mettre à jour la plage normale
        const rangeEl = document.getElementById("statusRange");
        if (rangeEl) {
            rangeEl.textContent = `${data.seuil_min} °C < T < ${data.seuil_max} °C`;
        }

        // Mettre à jour l'alerte active
        const alertEl = document.getElementById("statusAlert");
        if (alertEl) {
            if (data.has_active_alert && data.last_temp !== null) {
                alertEl.innerHTML = `<span style="color: #e03131; font-weight: 600;">⚠️ Alerte active : ${data.last_temp.toFixed(1)} °C hors plage normale</span>`;
            } else {
                alertEl.textContent = "Aucune alerte active.";
            }
        }

        // Mettre à jour le compteur d'incidents
        const counterEl = document.getElementById("statusCounter");
        if (counterEl) {
            counterEl.textContent = data.incidents_count;
        }

    } catch (e) {
        console.log("Erreur lors du chargement de l'état :", e);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadLatest(); // chargement initial
    loadStatus(); // chargement initial de l'état
    setInterval(loadLatest, 5000); // mise à jour toutes les 5 secondes
    setInterval(loadStatus, 10000); // mise à jour de l'état toutes les 10 secondes

    const sendManualBtn = document.getElementById("sendManualBtn");
    if (sendManualBtn) {
        sendManualBtn.addEventListener("click", sendManualMeasure);
    }

    const refreshStatusBtn = document.getElementById("refreshStatusBtn");
    if (refreshStatusBtn) {
        refreshStatusBtn.addEventListener("click", async () => {
            refreshStatusBtn.disabled = true;
            refreshStatusBtn.textContent = "Rafraîchissement...";
            await Promise.all([loadLatest(), loadStatus()]);
            refreshStatusBtn.disabled = false;
            refreshStatusBtn.textContent = "Rafraîchir l'état";
        });
    }
});