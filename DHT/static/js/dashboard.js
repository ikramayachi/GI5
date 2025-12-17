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

document.addEventListener("DOMContentLoaded", () => {
    loadLatest(); // chargement initial
    setInterval(loadLatest, 5000); // mise à jour toutes les 5 secondes

    const sendManualBtn = document.getElementById("sendManualBtn");
    if (sendManualBtn) {
        sendManualBtn.addEventListener("click", sendManualMeasure);
    }
});