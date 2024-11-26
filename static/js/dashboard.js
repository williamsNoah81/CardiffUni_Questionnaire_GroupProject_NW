function createStatsOverview() {
    let mainContent = document.getElementById('mainContent');
    if (!mainContent) {
        mainContent = document.createElement('div');
        mainContent.id = 'mainContent';
        const footer = document.querySelector('footer');
        if (footer) {
            footer.parentNode.insertBefore(mainContent, footer);
        } else {
            document.body.appendChild(mainContent);
        }
    }

    let statsContainer = document.getElementById('statsOverview');
    if (!statsContainer) {
        statsContainer = document.createElement('div');
        statsContainer.id = 'statsOverview';
        statsContainer.className = 'container mb-5';
        mainContent.appendChild(statsContainer);
    }

    statsContainer.innerHTML = `
        <div class="stats-fade-in">
            <h2 class="mx-auto p-3">Stats Overview</h2>
            <div class="row g-5">
                <div class="col-12 col-md-6">
                    <div class="card shadow-sm chart-container">
                        <div class="card-body">
                            <h5 class="card-title">Vote Distribution</h5>
                            <div style="height: 300px;">
                                <canvas id="pieChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-6">
                    <div class="card shadow-sm chart-container">
                        <div class="card-body">
                            <h5 class="card-title">Monthly Sales</h5>
                            <div style="height: 300px;">
                                <canvas id="barChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    initializeCharts();
}

// Global variables for chart instances
let pieChart, barChart;
const categories = ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

// Helper functions for random data
function generateRandomData(min, max, count) {
    return Array.from({ length: count }, () =>
        Math.floor(Math.random() * (max - min + 1)) + min
    );
}

function generateRandomColors(count, alpha = 0.8) {
    return Array.from({ length: count }, () => {
        const r = Math.floor(Math.random() * 256);
        const g = Math.floor(Math.random() * 256);
        const b = Math.floor(Math.random() * 256);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    });
}

// Initialize charts with initial data
function initializeCharts() {
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    const barCtx = document.getElementById('barChart').getContext('2d');

    // Initialize pie chart
    pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: categories,
            datasets: [{
                label: 'Sales Distribution',
                data: generateRandomData(10, 100, categories.length),
                backgroundColor: generateRandomColors(categories.length),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Live Sales Distribution'
                }
            }
        }
    });

    // Initialize bar chart
    barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Monthly Sales',
                data: generateRandomData(1000, 5000, months.length),
                backgroundColor: generateRandomColors(months.length, 0.2),
                borderColor: generateRandomColors(months.length, 1),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => `$${value}`
                    }
                }
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Live Monthly Sales'
                }
            }
        }
    });
}

// Function to update charts with new random data
function updateCharts() {
    // Update pie chart
    pieChart.data.datasets[0].data = generateRandomData(10, 100, categories.length);
    pieChart.data.datasets[0].backgroundColor = generateRandomColors(categories.length);
    pieChart.update('active');

    // Update bar chart
    barChart.data.datasets[0].data = generateRandomData(1000, 5000, months.length);
    barChart.data.datasets[0].backgroundColor = generateRandomColors(months.length, 0.2);
    barChart.data.datasets[0].borderColor = generateRandomColors(months.length, 1);
    barChart.update('active');
}

// Modified handleGenerateReport function
function handleGenerateReport() {
    // Update the charts with new random data
    updateCharts();
}
// Call the function when the document is ready
document.addEventListener('DOMContentLoaded');
