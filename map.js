let map;
let districtLayer;
let selectedLayer = null;
let currentMapView = "change";
let terrainChart = null;
let compareChart = null;
let dashboardChart = null;

// Initialize map
map = L.map("map").setView([19.7515, 75.7139], 7);

// Base map
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "© OpenStreetMap contributors"
}).addTo(map);

// ---------------- Color Functions ----------------

function getImpactColor(impact) {
    if (impact === "Low") {
        return "#95d5b2";
    } else if (impact === "Medium") {
        return "#ffdd57";
    } else if (impact === "High") {
        return "#f77f00";
    } else if (impact === "Very High") {
        return "#d00000";
    } else {
        return "#adb5bd";
    }
}

function getUrbanColor(value) {
    if (value <= 10) {
        return "#d8f3dc";
    } else if (value <= 20) {
        return "#95d5b2";
    } else if (value <= 35) {
        return "#ffdd57";
    } else if (value <= 50) {
        return "#f77f00";
    } else {
        return "#d00000";
    }
}

function getPredictionColor(probability) {
    if (probability < 50) {
        return "#95d5b2";
    } else if (probability < 65) {
        return "#ffdd57";
    } else if (probability < 80) {
        return "#f77f00";
    } else {
        return "#d00000";
    }
}

function hexToRgb(hex) {
    hex = hex.replace("#", "");

    const bigint = parseInt(hex, 16);

    return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255
    };
}

function formatChange(value) {
    if (value > 0) {
        return "+" + value;
    }

    return value;
}

// ---------------- District and Prediction Helpers ----------------

function getDistrictName(feature) {
    let name = (
        feature.properties.DISTRICT ||
        feature.properties.District ||
        feature.properties.district ||
        feature.properties.district_name ||
        feature.properties.NAME_2 ||
        feature.properties.NAME ||
        feature.properties.name ||
        feature.properties.dtname ||
        feature.properties.DTNAME ||
        "Unknown"
    );

    name = String(name).trim();

    const nameFix = {
        "Bid": "Beed",
        "Buldana": "Buldhana",
        "Bombay": "Mumbai",
        "Greater Bombay": "Mumbai",
        "Mumbai Suburban District": "Mumbai Suburban",
        "Ahmadnagar": "Ahmednagar",
        "Nasik": "Nashik"
    };

    return nameFix[name] || name;
}

function getPrediction2034(districtName) {
    if (
        typeof terrainPrediction2034 !== "undefined" &&
        terrainPrediction2034[districtName]
    ) {
        return terrainPrediction2034[districtName];
    }

    return null;
}

// ---------------- District Style ----------------

function districtStyle(feature) {
    const districtName = getDistrictName(feature);
    const data = terrainChangeData[districtName];

    let fillColor = "#cccccc";

    if (data) {
        if (currentMapView === "2014") {
            fillColor = getUrbanColor(data.urban2014);
        } else if (currentMapView === "2024") {
            fillColor = getUrbanColor(data.urban2024);
        } else if (currentMapView === "2034") {
            const prediction = getPrediction2034(districtName);

            if (prediction) {
                fillColor = getPredictionColor(prediction.probability);
            }
        } else {
            fillColor = getImpactColor(data.impact);
        }
    }

    return {
        color: "#1b4332",
        weight: 1.2,
        fillColor: fillColor,
        fillOpacity: 0.65
    };
}

function highlightDistrict(layer) {
    layer.setStyle({
        color: "#00e676",
        weight: 4,
        fillOpacity: 0.85
    });

    layer.bringToFront();
}

function resetDistrictStyle(layer) {
    if (districtLayer) {
        districtLayer.resetStyle(layer);
    }
}

// ---------------- Popup ----------------

function createPopupContent(districtName) {
    const data = terrainChangeData[districtName];
    const prediction = getPrediction2034(districtName);

    if (!data) {
        return `
            <b>${districtName}</b><br>
            Terrain data not available.
        `;
    }

    let predictionText = "";

    if (prediction) {
        predictionText = `
            <br>
            2034 Risk: <b>${prediction.risk}</b><br>
            Probability: ${prediction.probability}%
        `;
    }

    return `
        <b>${districtName}</b><br>
        Impact: <b>${data.impact}</b><br>
        Forest: ${data.forest2014}% → ${data.forest2024}%<br>
        Urban: ${data.urban2014}% → ${data.urban2024}%<br>
        Agriculture: ${data.agriculture2014}% → ${data.agriculture2024}%
        ${predictionText}
    `;
}

// ---------------- Chart ----------------

function createTerrainChart(districtName, data) {
    const chartCanvas = document.getElementById("terrainChart");

    if (!chartCanvas) {
        return;
    }

    if (terrainChart) {
        terrainChart.destroy();
    }

    const prediction = getPrediction2034(districtName);

    terrainChart = new Chart(chartCanvas, {
        type: "bar",
        data: {
            labels: ["Forest", "Urban", "Agriculture", "Barren"],
            datasets: [
                {
                    label: "2014",
                    data: [
                        data.forest2014,
                        data.urban2014,
                        data.agriculture2014,
                        data.barren2014
                    ],
                    backgroundColor: "rgba(54, 162, 235, 0.55)"
                },
                {
                    label: "2024",
                    data: [
                        data.forest2024,
                        data.urban2024,
                        data.agriculture2024,
                        data.barren2024
                    ],
                    backgroundColor: "rgba(255, 99, 132, 0.55)"
                },
                ...(prediction ? [
                    {
                        label: "2034 ML Prediction",
                        data: [
                            prediction.forest2034,
                            prediction.urban2034,
                            prediction.agriculture2034,
                            prediction.barren2034
                        ],
                        backgroundColor: "rgba(255, 206, 86, 0.65)"
                    }
                ] : [])
            ]
        },
        options: {
            responsive: true,
            animation: false,
            plugins: {
                title: {
                    display: true,
                    text: districtName + " Terrain Analysis"
                },
                legend: {
                    position: "bottom"
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: "Percentage (%)"
                    }
                }
            }
        }
    });
}

// ---------------- Info Panel ----------------

function showDistrictInfo(districtName) {
    const data = terrainChangeData[districtName];
    const infoPanel = document.getElementById("infoPanel");

    if (!data) {
        infoPanel.innerHTML = `
            <h2>${districtName}</h2>
            <p>No terrain change data available for this district.</p>
        `;
        return;
    }

    const forestDiff = data.forest2024 - data.forest2014;
    const urbanDiff = data.urban2024 - data.urban2014;
    const agricultureDiff = data.agriculture2024 - data.agriculture2014;
    const barrenDiff = data.barren2024 - data.barren2014;

    const prediction = getPrediction2034(districtName);

    let viewTitle = "2014 vs 2024 Terrain Comparison";

    if (currentMapView === "2014") {
        viewTitle = "2014 Terrain View";
    } else if (currentMapView === "2024") {
        viewTitle = "2024 Terrain View";
    } else if (currentMapView === "2034") {
        viewTitle = "2034 ML-Based Terrain Prediction";
    }

    infoPanel.innerHTML = `
        <h3>${districtName}</h3>
        <h4 class="view-title">${viewTitle}</h4>

        <p>${data.summary}</p>

        <div class="impact-badge ${data.impact.toLowerCase().replace(" ", "-")}">
            ${data.impact} Terrain Change
        </div>

        <table class="comparison-table">
            <tr>
                <th>Terrain Type</th>
                <th>2014</th>
                <th>2024</th>
                <th>Change</th>
            </tr>

            <tr>
                <td>Forest</td>
                <td>${data.forest2014}%</td>
                <td>${data.forest2024}%</td>
                <td>${formatChange(forestDiff)}%</td>
            </tr>

            <tr>
                <td>Urban</td>
                <td>${data.urban2014}%</td>
                <td>${data.urban2024}%</td>
                <td>${formatChange(urbanDiff)}%</td>
            </tr>

            <tr>
                <td>Agriculture</td>
                <td>${data.agriculture2014}%</td>
                <td>${data.agriculture2024}%</td>
                <td>${formatChange(agricultureDiff)}%</td>
            </tr>

            <tr>
                <td>Barren Land</td>
                <td>${data.barren2014}%</td>
                <td>${data.barren2024}%</td>
                <td>${formatChange(barrenDiff)}%</td>
            </tr>
        </table>

        ${prediction ? `
            <div class="prediction-box">
                <h3>2034 Trained ML Prediction</h3>

                <table class="prediction-table">
                    <tr>
                        <th>Terrain Type</th>
                        <th>Predicted 2034</th>
                    </tr>

                    <tr>
                        <td>Forest</td>
                        <td>${prediction.forest2034}%</td>
                    </tr>

                    <tr>
                        <td>Urban</td>
                        <td>${prediction.urban2034}%</td>
                    </tr>

                    <tr>
                        <td>Agriculture</td>
                        <td>${prediction.agriculture2034}%</td>
                    </tr>

                    <tr>
                        <td>Barren Land</td>
                        <td>${prediction.barren2034}%</td>
                    </tr>
                </table>

                <div class="prediction-risk">
                    Model Used:
                    <b>${prediction.model || "Random Forest Regression"}</b>
                    <br>
                    Probability of Major Terrain Change:
                    <b>${prediction.probability}%</b>
                    <br>
                    Predicted Risk Level:
                    <b>${prediction.risk}</b>
                </div>
            </div>
        ` : `
            <div class="prediction-box">
                <h3>2034 ML Prediction</h3>
                <p>No trained prediction available for this district.</p>
            </div>
        `}

        <div class="chart-box">
            <canvas id="terrainChart"></canvas>
        </div>

        <button class="report-btn" onclick="generateDistrictReport('${districtName}')">
            Generate District Report
        </button>

        <button class="pdf-btn" onclick="downloadDistrictPDF('${districtName}')">
            Download Report as PDF
        </button>

        <div id="districtReport" class="district-report"></div>
    `;

    createTerrainChart(districtName, data);
}

// ---------------- District Report ----------------

function generateDistrictReport(districtName) {
    const data = terrainChangeData[districtName];
    const prediction = getPrediction2034(districtName);
    const reportBox = document.getElementById("districtReport");

    if (!data || !reportBox) {
        return;
    }

    const forestDiff = data.forest2024 - data.forest2014;
    const urbanDiff = data.urban2024 - data.urban2014;
    const agricultureDiff = data.agriculture2024 - data.agriculture2014;
    const barrenDiff = data.barren2024 - data.barren2014;

    let predictionParagraph = "";

    if (prediction) {
        predictionParagraph = `
            <p>
                The trained machine learning model predicts that by 2034, forest area may be
                <b>${prediction.forest2034}%</b>, urban area may be
                <b>${prediction.urban2034}%</b>, agricultural land may be
                <b>${prediction.agriculture2034}%</b>, and barren land may be
                <b>${prediction.barren2034}%</b>. The probability of major terrain change is
                <b>${prediction.probability}%</b>, with a predicted risk level of
                <b>${prediction.risk}</b>.
            </p>
        `;
    }

    reportBox.innerHTML = `
        <h3>Terrain Change Report for ${districtName}</h3>

        <p>
            The terrain analysis of <b>${districtName}</b> shows changes in land-use
            patterns between 2014 and 2024. The district has been classified under
            <b>${data.impact}</b> terrain change category.
        </p>

        <p>
            Forest area changed from <b>${data.forest2014}%</b> in 2014 to
            <b>${data.forest2024}%</b> in 2024, showing a change of
            <b>${formatChange(forestDiff)}%</b>.
        </p>

        <p>
            Urban or built-up area changed from <b>${data.urban2014}%</b> in 2014 to
            <b>${data.urban2024}%</b> in 2024, showing a change of
            <b>${formatChange(urbanDiff)}%</b>.
        </p>

        <p>
            Agricultural land changed from <b>${data.agriculture2014}%</b> in 2014 to
            <b>${data.agriculture2024}%</b> in 2024, showing a change of
            <b>${formatChange(agricultureDiff)}%</b>.
        </p>

        <p>
            Barren land changed from <b>${data.barren2014}%</b> in 2014 to
            <b>${data.barren2024}%</b> in 2024, showing a change of
            <b>${formatChange(barrenDiff)}%</b>.
        </p>

        ${predictionParagraph}

        <p>
            Overall, ${data.summary}
        </p>

        <button class="copy-btn" onclick="copyDistrictReport()">
            Copy Report
        </button>
    `;
}

function copyDistrictReport() {
    const reportBox = document.getElementById("districtReport");

    if (!reportBox) {
        return;
    }

    const reportText = reportBox.innerText;

    navigator.clipboard.writeText(reportText)
        .then(() => {
            alert("District report copied successfully!");
        })
        .catch(() => {
            alert("Could not copy report.");
        });
}

// ---------------- District PDF - Fixed Layout ----------------

async function downloadDistrictPDF(districtName) {
    const data = terrainChangeData[districtName];
    const prediction = getPrediction2034(districtName);

    if (!data) {
        alert("No terrain data available for this district.");
        return;
    }

    const chartCanvas = document.getElementById("terrainChart");

    if (!chartCanvas) {
        alert("Please select a district first so the graph is visible.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const left = 15;
    const right = 15;
    const usableWidth = pageWidth - left - right;

    const forestDiff = data.forest2024 - data.forest2014;
    const urbanDiff = data.urban2024 - data.urban2014;
    const agricultureDiff = data.agriculture2024 - data.agriculture2014;
    const barrenDiff = data.barren2024 - data.barren2014;

    const impactColor = getImpactColor(data.impact);
    const chartImage = chartCanvas.toDataURL("image/png", 1.0);

    function addHeader() {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(18);
        pdf.setTextColor(27, 67, 50);
        pdf.text("GeoTerrainMH District Terrain Report", left, 18);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        pdf.text("GIS-Based Terrain Change Analysis of Maharashtra", left, 25);

        pdf.setDrawColor(216, 243, 220);
        pdf.setLineWidth(0.6);
        pdf.line(left, 31, pageWidth - right, 31);
    }

    function addWrappedText(text, x, y, maxWidth, lineHeight) {
        const lines = pdf.splitTextToSize(text, maxWidth);
        pdf.text(lines, x, y);
        return y + lines.length * lineHeight;
    }

    function addFooterNote(pageLabel) {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);
        pdf.text(pageLabel, pageWidth - right, pageHeight - 8, {
            align: "right"
        });
    }

    function addMainTable(startY) {
        const tableX = left;
        const tableY = startY;

        const colWidths = [65, 35, 35, 35];
        const rowHeight = 11;

        const headers = ["Terrain Type", "2014", "2024", "Change"];

        const rows = [
            ["Forest", `${data.forest2014}%`, `${data.forest2024}%`, `${formatChange(forestDiff)}%`],
            ["Urban", `${data.urban2014}%`, `${data.urban2024}%`, `${formatChange(urbanDiff)}%`],
            ["Agriculture", `${data.agriculture2014}%`, `${data.agriculture2024}%`, `${formatChange(agricultureDiff)}%`],
            ["Barren Land", `${data.barren2014}%`, `${data.barren2024}%`, `${formatChange(barrenDiff)}%`]
        ];

        let x = tableX;

        pdf.setFillColor(27, 67, 50);
        pdf.setTextColor(255, 255, 255);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);

        for (let i = 0; i < headers.length; i++) {
            pdf.rect(x, tableY, colWidths[i], rowHeight, "F");
            pdf.text(headers[i], x + colWidths[i] / 2, tableY + 7, {
                align: "center"
            });
            x += colWidths[i];
        }

        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(30, 30, 30);

        for (let r = 0; r < rows.length; r++) {
            x = tableX;
            const y = tableY + rowHeight * (r + 1);

            for (let c = 0; c < rows[r].length; c++) {
                pdf.setDrawColor(220, 220, 220);
                pdf.rect(x, y, colWidths[c], rowHeight);

                if (c === 0) {
                    pdf.setFont("helvetica", "bold");
                    pdf.setTextColor(27, 67, 50);
                    pdf.text(rows[r][c], x + 3, y + 7);
                } else {
                    pdf.setFont("helvetica", "normal");
                    pdf.setTextColor(30, 30, 30);
                    pdf.text(rows[r][c], x + colWidths[c] / 2, y + 7, {
                        align: "center"
                    });
                }

                x += colWidths[c];
            }
        }

        return tableY + rowHeight * 5;
    }

    function addPredictionTable(startY) {
        if (!prediction) {
            return startY;
        }

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(13);
        pdf.setTextColor(188, 108, 37);
        pdf.text("2034 ML Prediction", left, startY);

        let y = startY + 7;

        const tableX = left;
        const colWidths = [75, 65];
        const rowHeight = 10;

        const rows = [
            ["Forest", `${prediction.forest2034}%`],
            ["Urban", `${prediction.urban2034}%`],
            ["Agriculture", `${prediction.agriculture2034}%`],
            ["Barren Land", `${prediction.barren2034}%`],
            ["Probability", `${prediction.probability}%`],
            ["Risk Level", prediction.risk]
        ];

        pdf.setFillColor(188, 108, 37);
        pdf.setTextColor(255, 255, 255);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);

        pdf.rect(tableX, y, colWidths[0], rowHeight, "F");
        pdf.rect(tableX + colWidths[0], y, colWidths[1], rowHeight, "F");

        pdf.text("Category", tableX + colWidths[0] / 2, y + 6.5, {
            align: "center"
        });

        pdf.text("Prediction", tableX + colWidths[0] + colWidths[1] / 2, y + 6.5, {
            align: "center"
        });

        for (let i = 0; i < rows.length; i++) {
            const rowY = y + rowHeight * (i + 1);

            pdf.setDrawColor(220, 220, 220);
            pdf.rect(tableX, rowY, colWidths[0], rowHeight);
            pdf.rect(tableX + colWidths[0], rowY, colWidths[1], rowHeight);

            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(27, 67, 50);
            pdf.text(rows[i][0], tableX + 3, rowY + 6.5);

            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(30, 30, 30);
            pdf.text(String(rows[i][1]), tableX + colWidths[0] + colWidths[1] / 2, rowY + 6.5, {
                align: "center"
            });
        }

        return y + rowHeight * (rows.length + 1);
    }

    // Page 1: Tables
    addHeader();

    let y = 43;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(27, 67, 50);
    pdf.text(`Terrain Change Report for ${districtName}`, left, y);

    y += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(35, 35, 35);
    y = addWrappedText(data.summary, left, y, usableWidth, 5);

    y += 7;

    const rgb = hexToRgb(impactColor);

    pdf.setFillColor(rgb.r, rgb.g, rgb.b);
    pdf.roundedRect(left, y, 62, 10, 4, 4, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text(`${data.impact} Terrain Change`, left + 31, y + 6.5, {
        align: "center"
    });

    y += 24;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.setTextColor(45, 106, 79);
    pdf.text("2014 vs 2024 Terrain Comparison Table", left, y);

    y += 7;

    y = addMainTable(y);

    y += 16;

    if (prediction) {
        y = addPredictionTable(y);
    }

    addFooterNote("Page 1");

    // Page 2: Full graph
    pdf.addPage();
    addHeader();

    y = 43;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(27, 67, 50);
    pdf.text("Comparison Graph", left, y);

    y += 12;

    pdf.setDrawColor(220, 220, 220);
    pdf.setFillColor(248, 249, 250);
    pdf.roundedRect(left, y, usableWidth, 145, 3, 3, "FD");

    pdf.addImage(chartImage, "PNG", left + 8, y + 10, usableWidth - 16, 125);

    addFooterNote("Page 2");

    // Page 3: Detailed analysis
    pdf.addPage();
    addHeader();

    y = 43;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(27, 67, 50);
    pdf.text("Detailed Terrain Analysis", left, y);

    y += 12;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.setTextColor(35, 35, 35);

    const paragraphs = [
        `The terrain analysis of ${districtName} shows changes in land-use patterns between 2014 and 2024. The district has been classified under the ${data.impact} terrain change category.`,

        `Forest area changed from ${data.forest2014}% in 2014 to ${data.forest2024}% in 2024, showing a change of ${formatChange(forestDiff)}%.`,

        `Urban or built-up area changed from ${data.urban2014}% in 2014 to ${data.urban2024}% in 2024, showing a change of ${formatChange(urbanDiff)}%.`,

        `Agricultural land changed from ${data.agriculture2014}% in 2014 to ${data.agriculture2024}% in 2024, showing a change of ${formatChange(agricultureDiff)}%.`,

        `Barren land changed from ${data.barren2014}% in 2014 to ${data.barren2024}% in 2024, showing a change of ${formatChange(barrenDiff)}%.`
    ];

    if (prediction) {
        paragraphs.push(
            `The trained machine learning model predicts that by 2034, forest area may be ${prediction.forest2034}%, urban area may be ${prediction.urban2034}%, agriculture may be ${prediction.agriculture2034}%, and barren land may be ${prediction.barren2034}%. The predicted risk level is ${prediction.risk} with ${prediction.probability}% probability of major terrain change.`
        );
    }

    paragraphs.push(`Overall, ${data.summary}`);

    paragraphs.forEach(paragraph => {
        y = addWrappedText(paragraph, left, y, usableWidth, 6);
        y += 6;
    });

    y += 8;

    pdf.setFillColor(244, 247, 243);
    pdf.rect(left, y, usableWidth, 36, "F");

    pdf.setFillColor(27, 67, 50);
    pdf.rect(left, y, 2, 36, "F");

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(35, 35, 35);

    const noteText = "Note: The 2034 prediction uses a trained Random Forest Regression model created from prototype terrain data. In future, this dataset can be replaced with official satellite-derived multi-year land-use and land-cover data.";

    addWrappedText(noteText, left + 6, y + 8, usableWidth - 12, 5);

    addFooterNote("Page 3");

    pdf.save(`${districtName}_Terrain_Report.pdf`);
}

// ---------------- District Events ----------------

function onEachDistrict(feature, layer) {
    const districtName = getDistrictName(feature);

    layer.bindPopup(createPopupContent(districtName));

    layer.on({
        mouseover: function () {
            if (layer !== selectedLayer) {
                highlightDistrict(layer);
            }
        },

        mouseout: function () {
            if (layer !== selectedLayer) {
                resetDistrictStyle(layer);
            }
        },

        click: function () {
            if (selectedLayer) {
                resetDistrictStyle(selectedLayer);
            }

            selectedLayer = layer;
            highlightDistrict(layer);

            map.fitBounds(layer.getBounds(), {
                padding: [40, 40]
            });

            layer.openPopup();
            showDistrictInfo(districtName);
        }
    });
}

// ---------------- View and Legend ----------------

function changeMapView() {
    currentMapView = document.getElementById("mapViewSelect").value;

    if (districtLayer) {
        districtLayer.setStyle(districtStyle);

        if (selectedLayer) {
            highlightDistrict(selectedLayer);
        }
    }

    updateLegend();

    if (selectedLayer) {
        const districtName = getDistrictName(selectedLayer.feature);
        showDistrictInfo(districtName);
    }
}

function updateLegend() {
    const legendBox = document.getElementById("legendBox");

    if (currentMapView === "2014") {
        legendBox.innerHTML = `
            <h4>2014 Urban Level</h4>
            <div><span class="very-low"></span> 0% - 10%</div>
            <div><span class="low-urban"></span> 11% - 20%</div>
            <div><span class="medium-urban"></span> 21% - 35%</div>
            <div><span class="high-urban"></span> 36% - 50%</div>
            <div><span class="extreme-urban"></span> Above 50%</div>
        `;
    } else if (currentMapView === "2024") {
        legendBox.innerHTML = `
            <h4>2024 Urban Level</h4>
            <div><span class="very-low"></span> 0% - 10%</div>
            <div><span class="low-urban"></span> 11% - 20%</div>
            <div><span class="medium-urban"></span> 21% - 35%</div>
            <div><span class="high-urban"></span> 36% - 50%</div>
            <div><span class="extreme-urban"></span> Above 50%</div>
        `;
    } else if (currentMapView === "2034") {
        legendBox.innerHTML = `
            <h4>2034 ML Prediction</h4>
            <div><span class="low"></span> Low Probability</div>
            <div><span class="medium"></span> Medium Probability</div>
            <div><span class="high"></span> High Probability</div>
            <div><span class="very-high"></span> Very High Probability</div>
        `;
    } else {
        legendBox.innerHTML = `
            <h4>Change View</h4>
            <div><span class="low"></span> Low Change</div>
            <div><span class="medium"></span> Medium Change</div>
            <div><span class="high"></span> High Change</div>
            <div><span class="very-high"></span> Very High Change</div>
        `;
    }
}

// ---------------- Reset Map ----------------

function resetMapView() {
    if (selectedLayer) {
        resetDistrictStyle(selectedLayer);
        selectedLayer.closePopup();
        selectedLayer = null;
    }

    if (districtLayer) {
        districtLayer.setStyle(districtStyle);
        map.fitBounds(districtLayer.getBounds());
    }

    document.getElementById("districtSearch").value = "";

    const infoPanel = document.getElementById("infoPanel");

    infoPanel.innerHTML = `
        <h2>Terrain Change Information</h2>
        <p>
            Search or click on a district to view terrain change information.
        </p>
    `;
}

// ---------------- Search ----------------

function searchDistrict() {
    const searchValue = document.getElementById("districtSearch").value.trim().toLowerCase();

    if (searchValue === "") {
        alert("Please enter a district name.");
        return;
    }

    const searchAlias = {
        "bid": "beed",
        "buldana": "buldhana",
        "bombay": "mumbai",
        "greater bombay": "mumbai",
        "nasik": "nashik",
        "sambhajinagar": "chhatrapati sambhajinagar",
        "chhatrapati sambhajinagar": "chhatrapati sambhajinagar",
        "osmanabad": "osmanabad",
        "dharashiv": "dharashiv"
    };

    const finalSearchValue = searchAlias[searchValue] || searchValue;

    let found = false;

    if (!districtLayer) {
        alert("District map is still loading. Please wait.");
        return;
    }

    districtLayer.eachLayer(function (layer) {
        const districtName = getDistrictName(layer.feature);
        const districtNameLower = districtName.toLowerCase();

        if (
            districtNameLower === finalSearchValue ||
            districtNameLower.includes(finalSearchValue)
        ) {
            found = true;

            if (selectedLayer) {
                resetDistrictStyle(selectedLayer);
            }

            selectedLayer = layer;
            highlightDistrict(layer);

            map.fitBounds(layer.getBounds(), {
                padding: [40, 40]
            });

            layer.openPopup();
            showDistrictInfo(districtName);
        }
    });

    if (!found) {
        alert("District not found. Please check spelling.");
    }
}

// ---------------- Compare Districts ----------------

function openComparePanel() {
    const comparePanel = document.getElementById("comparePanel");
    const dashboardPanel = document.getElementById("dashboardPanel");

    if (dashboardPanel) {
        dashboardPanel.style.display = "none";
    }

    comparePanel.style.display = "block";

    loadDistrictDropdowns();
}

function closeComparePanel() {
    const comparePanel = document.getElementById("comparePanel");

    comparePanel.style.display = "none";
}

function loadDistrictDropdowns() {
    const districtOne = document.getElementById("districtOne");
    const districtTwo = document.getElementById("districtTwo");

    if (!districtOne || !districtTwo) {
        return;
    }

    const currentOne = districtOne.value;
    const currentTwo = districtTwo.value;

    districtOne.innerHTML = `<option value="">Select First District</option>`;
    districtTwo.innerHTML = `<option value="">Select Second District</option>`;

    const districts = Object.keys(terrainChangeData).sort();

    districts.forEach(district => {
        districtOne.innerHTML += `<option value="${district}">${district}</option>`;
        districtTwo.innerHTML += `<option value="${district}">${district}</option>`;
    });

    districtOne.value = currentOne;
    districtTwo.value = currentTwo;
}

function compareDistricts() {
    const districtOneName = document.getElementById("districtOne").value;
    const districtTwoName = document.getElementById("districtTwo").value;
    const compareResult = document.getElementById("compareResult");

    if (districtOneName === "" || districtTwoName === "") {
        alert("Please select both districts.");
        return;
    }

    if (districtOneName === districtTwoName) {
        alert("Please select two different districts.");
        return;
    }

    const d1 = terrainChangeData[districtOneName];
    const d2 = terrainChangeData[districtTwoName];

    const p1 = getPrediction2034(districtOneName);
    const p2 = getPrediction2034(districtTwoName);

    const d1UrbanChange = d1.urban2024 - d1.urban2014;
    const d2UrbanChange = d2.urban2024 - d2.urban2014;

    const d1AgricultureChange = d1.agriculture2024 - d1.agriculture2014;
    const d2AgricultureChange = d2.agriculture2024 - d2.agriculture2014;

    compareResult.innerHTML = `
        <h3>${districtOneName} vs ${districtTwoName}</h3>

        <table class="compare-table">
            <tr>
                <th>Category</th>
                <th>${districtOneName}</th>
                <th>${districtTwoName}</th>
            </tr>

            <tr>
                <td>Impact</td>
                <td>${d1.impact}</td>
                <td>${d2.impact}</td>
            </tr>

            <tr>
                <td>Urban 2014</td>
                <td>${d1.urban2014}%</td>
                <td>${d2.urban2014}%</td>
            </tr>

            <tr>
                <td>Urban 2024</td>
                <td>${d1.urban2024}%</td>
                <td>${d2.urban2024}%</td>
            </tr>

            <tr>
                <td>Urban Change</td>
                <td>${formatChange(d1UrbanChange)}%</td>
                <td>${formatChange(d2UrbanChange)}%</td>
            </tr>

            <tr>
                <td>Agriculture Change</td>
                <td>${formatChange(d1AgricultureChange)}%</td>
                <td>${formatChange(d2AgricultureChange)}%</td>
            </tr>

            <tr>
                <td>2034 Risk</td>
                <td>${p1 ? p1.risk : "N/A"}</td>
                <td>${p2 ? p2.risk : "N/A"}</td>
            </tr>

            <tr>
                <td>2034 Probability</td>
                <td>${p1 ? p1.probability + "%" : "N/A"}</td>
                <td>${p2 ? p2.probability + "%" : "N/A"}</td>
            </tr>
        </table>

        <div class="compare-chart-box">
            <canvas id="compareChart"></canvas>
        </div>

        <div class="compare-summary">
            <b>Comparison Summary:</b><br>
            ${districtOneName} has an urban growth of 
            <b>${formatChange(d1UrbanChange)}%</b>, while ${districtTwoName} has an urban growth of 
            <b>${formatChange(d2UrbanChange)}%</b>.
            This helps compare terrain change intensity between both districts.
        </div>

        <button class="compare-pdf-btn" onclick="downloadComparisonPDF('${districtOneName}', '${districtTwoName}')">
            Download Comparison PDF
        </button>
    `;

    createCompareChart(districtOneName, districtTwoName, d1, d2, p1, p2);
}

function createCompareChart(districtOneName, districtTwoName, d1, d2, p1, p2) {
    const chartCanvas = document.getElementById("compareChart");

    if (!chartCanvas) {
        return;
    }

    if (compareChart) {
        compareChart.destroy();
    }

    const labels = ["Forest 2024", "Urban 2024", "Agriculture 2024", "Barren 2024"];

    const districtOneData = [
        d1.forest2024,
        d1.urban2024,
        d1.agriculture2024,
        d1.barren2024
    ];

    const districtTwoData = [
        d2.forest2024,
        d2.urban2024,
        d2.agriculture2024,
        d2.barren2024
    ];

    if (p1 && p2) {
        labels.push("Urban 2034");
        districtOneData.push(p1.urban2034);
        districtTwoData.push(p2.urban2034);
    }

    compareChart = new Chart(chartCanvas, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [
                {
                    label: districtOneName,
                    data: districtOneData,
                    backgroundColor: "rgba(54, 162, 235, 0.55)"
                },
                {
                    label: districtTwoName,
                    data: districtTwoData,
                    backgroundColor: "rgba(255, 99, 132, 0.55)"
                }
            ]
        },
        options: {
            responsive: true,
            animation: false,
            plugins: {
                title: {
                    display: true,
                    text: districtOneName + " vs " + districtTwoName
                },
                legend: {
                    position: "bottom"
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: "Percentage (%)"
                    }
                }
            }
        }
    });
}

// ---------------- Comparison PDF - Fixed Layout ----------------

async function downloadComparisonPDF(districtOneName, districtTwoName) {
    const d1 = terrainChangeData[districtOneName];
    const d2 = terrainChangeData[districtTwoName];

    const p1 = getPrediction2034(districtOneName);
    const p2 = getPrediction2034(districtTwoName);

    if (!d1 || !d2) {
        alert("Comparison data not available.");
        return;
    }

    const compareCanvas = document.getElementById("compareChart");

    if (!compareCanvas) {
        alert("Please generate comparison chart first.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const left = 15;
    const right = 15;
    const usableWidth = pageWidth - left - right;

    const d1UrbanChange = d1.urban2024 - d1.urban2014;
    const d2UrbanChange = d2.urban2024 - d2.urban2014;

    const d1ForestChange = d1.forest2024 - d1.forest2014;
    const d2ForestChange = d2.forest2024 - d2.forest2014;

    const d1AgricultureChange = d1.agriculture2024 - d1.agriculture2014;
    const d2AgricultureChange = d2.agriculture2024 - d2.agriculture2014;

    const d1BarrenChange = d1.barren2024 - d1.barren2014;
    const d2BarrenChange = d2.barren2024 - d2.barren2014;

    const chartImage = compareCanvas.toDataURL("image/png", 1.0);

    function addHeader() {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(18);
        pdf.setTextColor(27, 67, 50);
        pdf.text("GeoTerrainMH District Comparison Report", left, 18);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        pdf.text("GIS-Based Terrain Change Comparison of Maharashtra", left, 25);

        pdf.setDrawColor(216, 243, 220);
        pdf.setLineWidth(0.6);
        pdf.line(left, 31, pageWidth - right, 31);
    }

    function addWrappedText(text, x, y, maxWidth, lineHeight) {
        const lines = pdf.splitTextToSize(text, maxWidth);
        pdf.text(lines, x, y);
        return y + lines.length * lineHeight;
    }

    function addFooterNote(pageLabel) {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);
        pdf.text(pageLabel, pageWidth - right, pageHeight - 8, {
            align: "right"
        });
    }

    function addCompareTable(startY) {
        const tableX = left;
        const tableY = startY;

        const colWidths = [60, 55, 55];
        const rowHeight = 10;

        const headers = ["Category", districtOneName, districtTwoName];

        const rows = [
            ["Impact", d1.impact, d2.impact],
            ["Forest Change", `${formatChange(d1ForestChange)}%`, `${formatChange(d2ForestChange)}%`],
            ["Urban Change", `${formatChange(d1UrbanChange)}%`, `${formatChange(d2UrbanChange)}%`],
            ["Agriculture Change", `${formatChange(d1AgricultureChange)}%`, `${formatChange(d2AgricultureChange)}%`],
            ["Barren Change", `${formatChange(d1BarrenChange)}%`, `${formatChange(d2BarrenChange)}%`],
            ["Urban 2024", `${d1.urban2024}%`, `${d2.urban2024}%`],
            ["Agriculture 2024", `${d1.agriculture2024}%`, `${d2.agriculture2024}%`],
            ["2034 Risk", p1 ? p1.risk : "N/A", p2 ? p2.risk : "N/A"],
            ["2034 Probability", p1 ? p1.probability + "%" : "N/A", p2 ? p2.probability + "%" : "N/A"]
        ];

        let x = tableX;

        pdf.setFillColor(27, 67, 50);
        pdf.setTextColor(255, 255, 255);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);

        for (let i = 0; i < headers.length; i++) {
            pdf.rect(x, tableY, colWidths[i], rowHeight, "F");
            pdf.text(headers[i], x + colWidths[i] / 2, tableY + 6.5, {
                align: "center"
            });
            x += colWidths[i];
        }

        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(30, 30, 30);

        for (let r = 0; r < rows.length; r++) {
            x = tableX;
            const y = tableY + rowHeight * (r + 1);

            for (let c = 0; c < rows[r].length; c++) {
                pdf.setDrawColor(220, 220, 220);
                pdf.rect(x, y, colWidths[c], rowHeight);

                if (c === 0) {
                    pdf.setFont("helvetica", "bold");
                    pdf.setTextColor(27, 67, 50);
                    pdf.text(rows[r][c], x + 3, y + 6.5);
                } else {
                    pdf.setFont("helvetica", "normal");
                    pdf.setTextColor(30, 30, 30);
                    pdf.text(String(rows[r][c]), x + colWidths[c] / 2, y + 6.5, {
                        align: "center"
                    });
                }

                x += colWidths[c];
            }
        }
    }

    // Page 1: Comparison table
    addHeader();

    let y = 43;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(27, 67, 50);
    pdf.text(`${districtOneName} vs ${districtTwoName}`, left, y);

    y += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(35, 35, 35);

    const introText = `This report compares terrain and land-use change between ${districtOneName} and ${districtTwoName}. The comparison includes 2014 and 2024 terrain values along with 2034 machine learning prediction risk where available.`;

    y = addWrappedText(introText, left, y, usableWidth, 5);

    y += 10;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.setTextColor(45, 106, 79);
    pdf.text("District Comparison Table", left, y);

    y += 7;

    addCompareTable(y);

    addFooterNote("Page 1");

    // Page 2: Full graph
    pdf.addPage();
    addHeader();

    y = 43;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(27, 67, 50);
    pdf.text("Comparison Graph", left, y);

    y += 12;

    pdf.setDrawColor(220, 220, 220);
    pdf.setFillColor(248, 249, 250);
    pdf.roundedRect(left, y, usableWidth, 145, 3, 3, "FD");

    pdf.addImage(chartImage, "PNG", left + 8, y + 10, usableWidth - 16, 125);

    addFooterNote("Page 2");

    // Page 3: Summary
    pdf.addPage();
    addHeader();

    y = 43;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(27, 67, 50);
    pdf.text("Comparison Summary", left, y);

    y += 12;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.setTextColor(35, 35, 35);

    let summaryText = `${districtOneName} has an urban growth of ${formatChange(d1UrbanChange)}%, while ${districtTwoName} has an urban growth of ${formatChange(d2UrbanChange)}%. ${districtOneName} is classified as ${d1.impact} terrain change, while ${districtTwoName} is classified as ${d2.impact} terrain change.`;

    if (p1 && p2) {
        summaryText += ` According to the 2034 ML prediction, ${districtOneName} has a ${p1.risk} risk level with ${p1.probability}% probability, while ${districtTwoName} has a ${p2.risk} risk level with ${p2.probability}% probability.`;
    }

    y = addWrappedText(summaryText, left, y, usableWidth, 6);

    y += 10;

    const detailedPoints = [
        `Forest change: ${districtOneName} shows ${formatChange(d1ForestChange)}%, while ${districtTwoName} shows ${formatChange(d2ForestChange)}%.`,
        `Urban change: ${districtOneName} shows ${formatChange(d1UrbanChange)}%, while ${districtTwoName} shows ${formatChange(d2UrbanChange)}%.`,
        `Agriculture change: ${districtOneName} shows ${formatChange(d1AgricultureChange)}%, while ${districtTwoName} shows ${formatChange(d2AgricultureChange)}%.`,
        `Barren land change: ${districtOneName} shows ${formatChange(d1BarrenChange)}%, while ${districtTwoName} shows ${formatChange(d2BarrenChange)}%.`
    ];

    detailedPoints.forEach(point => {
        y = addWrappedText(point, left, y, usableWidth, 6);
        y += 5;
    });

    y += 8;

    pdf.setFillColor(244, 247, 243);
    pdf.rect(left, y, usableWidth, 36, "F");

    pdf.setFillColor(27, 67, 50);
    pdf.rect(left, y, 2, 36, "F");

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(35, 35, 35);

    const noteText = "Note: The comparison and 2034 prediction values are prototype outputs. Future versions can use official satellite-derived land-use and land-cover data for higher accuracy.";

    addWrappedText(noteText, left + 6, y + 8, usableWidth - 12, 5);

    addFooterNote("Page 3");

    pdf.save(`${districtOneName}_vs_${districtTwoName}_Comparison_Report.pdf`);
}

// ---------------- Dashboard ----------------

function openDashboardPanel() {
    const dashboardPanel = document.getElementById("dashboardPanel");
    const comparePanel = document.getElementById("comparePanel");

    if (comparePanel) {
        comparePanel.style.display = "none";
    }

    dashboardPanel.style.display = "block";
    createDashboardStats();
}

function closeDashboardPanel() {
    const dashboardPanel = document.getElementById("dashboardPanel");

    dashboardPanel.style.display = "none";
}

function createDashboardStats() {
    const dashboardCards = document.getElementById("dashboardCards");

    if (!dashboardCards) {
        return;
    }

    const districts = Object.keys(terrainChangeData);

    let highestUrbanGrowth = null;
    let highestForestLoss = null;
    let highestAgricultureLoss = null;
    let highestBarrenIncrease = null;
    let highestPredictionRisk = null;

    districts.forEach(district => {
        const data = terrainChangeData[district];
        const prediction = getPrediction2034(district);

        const urbanGrowth = data.urban2024 - data.urban2014;
        const forestLoss = data.forest2014 - data.forest2024;
        const agricultureLoss = data.agriculture2014 - data.agriculture2024;
        const barrenIncrease = data.barren2024 - data.barren2014;

        if (!highestUrbanGrowth || urbanGrowth > highestUrbanGrowth.value) {
            highestUrbanGrowth = {
                district: district,
                value: urbanGrowth
            };
        }

        if (!highestForestLoss || forestLoss > highestForestLoss.value) {
            highestForestLoss = {
                district: district,
                value: forestLoss
            };
        }

        if (!highestAgricultureLoss || agricultureLoss > highestAgricultureLoss.value) {
            highestAgricultureLoss = {
                district: district,
                value: agricultureLoss
            };
        }

        if (!highestBarrenIncrease || barrenIncrease > highestBarrenIncrease.value) {
            highestBarrenIncrease = {
                district: district,
                value: barrenIncrease
            };
        }

        if (prediction) {
            if (!highestPredictionRisk || prediction.probability > highestPredictionRisk.value) {
                highestPredictionRisk = {
                    district: district,
                    value: prediction.probability
                };
            }
        }
    });

    dashboardCards.innerHTML = `
        <div class="dashboard-card">
            <h3>Highest Urban Growth</h3>
            <p>${highestUrbanGrowth.district}</p>
            <span>+${highestUrbanGrowth.value}% urban increase</span>
        </div>

        <div class="dashboard-card">
            <h3>Highest Forest Loss</h3>
            <p>${highestForestLoss.district}</p>
            <span>-${highestForestLoss.value}% forest decrease</span>
        </div>

        <div class="dashboard-card">
            <h3>Highest Agriculture Loss</h3>
            <p>${highestAgricultureLoss.district}</p>
            <span>-${highestAgricultureLoss.value}% agriculture decrease</span>
        </div>

        <div class="dashboard-card">
            <h3>Highest Barren Land Increase</h3>
            <p>${highestBarrenIncrease.district}</p>
            <span>+${highestBarrenIncrease.value}% barren land increase</span>
        </div>

        <div class="dashboard-card">
            <h3>Highest 2034 ML Risk</h3>
            <p>${highestPredictionRisk ? highestPredictionRisk.district : "N/A"}</p>
            <span>${highestPredictionRisk ? highestPredictionRisk.value + "% probability" : "Prediction not available"}</span>
        </div>
    `;

    createDashboardChart();
}

function createDashboardChart() {
    const chartCanvas = document.getElementById("dashboardChart");

    if (!chartCanvas) {
        return;
    }

    if (dashboardChart) {
        dashboardChart.destroy();
    }

    const districts = Object.keys(terrainChangeData);

    const growthData = districts.map(district => {
        const data = terrainChangeData[district];

        return {
            district: district,
            urbanGrowth: data.urban2024 - data.urban2014
        };
    });

    growthData.sort((a, b) => b.urbanGrowth - a.urbanGrowth);

    const topDistricts = growthData.slice(0, 7);

    dashboardChart = new Chart(chartCanvas, {
        type: "bar",
        data: {
            labels: topDistricts.map(item => item.district),
            datasets: [
                {
                    label: "Urban Growth 2014-2024 (%)",
                    data: topDistricts.map(item => item.urbanGrowth),
                    backgroundColor: "rgba(255, 99, 132, 0.6)"
                }
            ]
        },
        options: {
            responsive: true,
            animation: false,
            plugins: {
                title: {
                    display: true,
                    text: "Top Districts by Urban Growth"
                },
                legend: {
                    position: "bottom"
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Growth (%)"
                    }
                }
            }
        }
    });
}

// ---------------- Load GeoJSON ----------------

fetch("data/maharashtra_districts.geojson")
    .then(response => {
        if (!response.ok) {
            throw new Error("GeoJSON file not found");
        }

        return response.json();
    })
    .then(data => {
        districtLayer = L.geoJSON(data, {
            style: districtStyle,
            onEachFeature: onEachDistrict
        }).addTo(map);

        map.fitBounds(districtLayer.getBounds());
    })
    .catch(error => {
        console.error("GeoJSON loading error:", error);
        alert("Could not load maharashtra_districts.geojson. Check file path and GeoJSON format.");
    });

// Press Enter to search
document.getElementById("districtSearch").addEventListener("keyup", function (event) {
    if (event.key === "Enter") {
        searchDistrict();
    }
});