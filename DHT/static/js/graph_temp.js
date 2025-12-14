const REFRESH_DELAY = 10000;
const MAX_POINTS = 30;
const TEMP_AXIS = { min: 0, max: 50 };
let tempChart;

async function fetchHistory() {
    const response = await fetch("/api/");
    if (!response.ok) {
        throw new Error("Impossible de récupérer /api/");
    }
    const payload = await response.json();
    return payload.data || [];
}

function trimToRecent(records) {
    if (records.length <= MAX_POINTS) {
        return records;
    }
    return records.slice(records.length - MAX_POINTS);
}

function prepareSeries(records, fieldName) {
    const ordered = [...records].sort(
        (a, b) => new Date(a.dt).getTime() - new Date(b.dt).getTime()
    );
    const trimmed = trimToRecent(ordered);

    const labels = trimmed.map((row) =>
        new Date(row.dt).toLocaleTimeString("fr-FR", { hour12: false })
    );
    const data = trimmed.map((row) => Number(row[fieldName]));
    return { labels, data };
}

function buildChartConfig(labels, data) {
    return {
        type: "line",
        data: {
            labels,
            datasets: [
                {
                    label: "Température (°C)",
                    data,
                    borderColor: "#ff4d4d",
                    backgroundColor: "#ff4d4d",
                    tension: 0.35,
                    pointRadius: 3,
                    fill: false,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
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
                    min: TEMP_AXIS.min,
                    max: TEMP_AXIS.max,
                    suggestedMin: TEMP_AXIS.min,
                    suggestedMax: TEMP_AXIS.max,
                    grace: 0,
                    bounds: "ticks",
                    ticks: {
                        stepSize: 5,
                        color: "#6b7a90",
                        font: { size: 12 },
                    },
                    grid: {
                        color: "#e3e8f4",
                    },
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
                            return `${context.parsed.y} °C`;
                        },
                    },
                },
            },
        },
    };
}

async function renderTemperatureChart() {
    const canvas = document.getElementById("tempChart");
    if (!canvas) return;

    try {
        const records = await fetchHistory();
        const { labels, data } = prepareSeries(records, "temp");

        if (!tempChart) {
            const config = buildChartConfig(labels, data);
            tempChart = new Chart(canvas.getContext("2d"), config);
        } else {
            tempChart.data.labels = labels;
            tempChart.data.datasets[0].data = data;
            tempChart.update("none");
        }
    } catch (error) {
        console.error("Erreur lors du chargement du graphe température :", error);
    }
}

renderTemperatureChart();
setInterval(renderTemperatureChart, REFRESH_DELAY);

