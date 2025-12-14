const REFRESH_DELAY = 10000;
const MAX_POINTS = 30;
const HUM_AXIS = { min: 0, max: 100 };
let humChart;

async function fetchHistory() {
    const response = await fetch("/api/");
    if (!response.ok) {
        throw new Error("Impossible de récupérer /api/");
    }
    const payload = await response.json();
    return payload.data || [];
}

function trimToRecent(records) {
    if (records.length <= MAX_POINTS) return records;
    return records.slice(records.length - MAX_POINTS);
}

function prepareSeries(records, fieldName) {
    const trimmed = trimToRecent(
        [...records].sort(
            (a, b) => new Date(a.dt).getTime() - new Date(b.dt).getTime()
        )
    );

    const labels = trimmed.map((row) =>
        new Date(row.dt).toLocaleTimeString("fr-FR", { hour12: false })
    );
    const data = trimmed.map((row) => Number(row[fieldName]));

    return { labels, data };
}

function buildChartConfig(labels, data, label, color) {
    return {
        type: "line",
        data: {
            labels,
            datasets: [
                {
                    label,
                    data,
                    fill: false,
                    borderColor: color,
                    backgroundColor: color,
                    tension: 0.3,
                    pointRadius: 3,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                x: {
                    ticks: {
                        autoSkip: true,
                        maxTicksLimit: 8,
                        color: "#6b7a90",
                        font: { size: 12 },
                    },
                    grid: {
                        color: "#e3e8f4",
                    },
                },

                y: {
                    min: HUM_AXIS.min,
                    max: HUM_AXIS.max,
                    suggestedMin: HUM_AXIS.min,
                    suggestedMax: HUM_AXIS.max,
                    grace: 0,
                    offset: false,
                    bounds: "ticks",   // ← empêche Chart.js de modifier l'échelle
                    ticks: {
                        stepSize: 10,
                        color: "#6b7a90",
                        font: { size: 12 },
                    },
                    grid: {
                        color: "#e3e8f4",
                    }
                },
            },

            plugins: {
                legend: {
                    labels: {
                        usePointStyle: true,
                        color: "#1c1c1c",
                    },
                },
                tooltip: {
                    callbacks: {
                        label(context) {
                            return `${context.parsed.y} %`;
                        },
                    },
                },
            },

            animation: false, // ← empêche le zoom automatique
        },
    };
}

async function renderHumidityChart() {
    const canvas = document.getElementById("humChart");
    if (!canvas) return;

    try {
        const records = await fetchHistory();
        const { labels, data } = prepareSeries(records, "hum");

        if (!humChart) {
            const config = buildChartConfig(
                labels,
                data,
                "Humidité (%)",
                "#1c92d2"
            );
            humChart = new Chart(canvas.getContext("2d"), config);
        } else {
            humChart.data.labels = labels;
            humChart.data.datasets[0].data = data;
            humChart.update("none");
        }
    } catch (error) {
        console.error("Erreur lors du chargement du graphe humidité :", error);
    }
}

renderHumidityChart();
setInterval(renderHumidityChart, REFRESH_DELAY);
