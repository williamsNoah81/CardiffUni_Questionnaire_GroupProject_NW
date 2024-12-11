// Initialize main containers and variables
let mainContent = document.querySelector('.container-fluid');
let chartsGrid = document.getElementById('chartsGrid');
let userContainer = document.getElementById('userContainer');
let currentChart = null;

/**
 * Handle Add User button click
 */
function handleAddUser() {
    // Clear existing charts
    if (userContainer) {
        userContainer.innerHTML = '';
    }

    // Create and display organization statistics
    createStatsOverview('business');
}

/**
 * Create statistics overview
 * @param {string} type - Type of statistics ('business' or 'individual')
 */
function createStatsOverview(type = 'individual') {
    // Clear existing content
    if (userContainer) {
        userContainer.innerHTML = '';
    }


    // Create statistics section
    const statsSection = document.createElement('div');
    statsSection.id = 'maturityStats';
    statsSection.className = 'container mb-5';

    statsSection.innerHTML = `
        <h2 class="text-center mb-4">Maturity Score Statistics</h2>
        
        <div class="button-group text-center mb-4">
            <button id="businessStats" class="btn ${type === 'business' ? 'btn-primary' : 'btn-secondary'} me-2">Business Statistics</button>
            <button id="individualStats" class="btn ${type === 'individual' ? 'btn-primary' : 'btn-secondary'}">Individual Statistics</button>
        </div>
        
        <div class="card mb-4">
            <div class="card-header">
                <h3 class="h5 mb-0">${type === 'business' ? 'Organisation' : 'Individual'} Statistics</h3>
            </div>
            <div class="card-body">
                <div id="orgChartsContainer" style="height: 300px;">
                    <canvas id="statisticsChart"></canvas>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h3 class="h5 mb-0">Detailed Statistics</h3>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Pillar</th>
                                <th>Type</th>
                                <th>Average Score</th>
                                <th>Completion Rate</th>
                                <th>Total Responses</th>
                                <th>Last Updated</th>
                            </tr>
                        </thead>
                        <tbody id="statsTableBody">
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    chartsGrid.appendChild(statsSection);

    // Add event listeners for buttons
    document.getElementById('businessStats').addEventListener('click', () => updateView('business'));
    document.getElementById('individualStats').addEventListener('click', () => updateView('individual'));

    // Load initial statistics
    loadStatistics(type);
}

/**
 * Update the current view
 * @param {string} type - Type of statistics to display
 */
async function updateView(type) {
    // Update button states
    document.getElementById('businessStats').classList.toggle('btn-primary', type === 'business');
    document.getElementById('businessStats').classList.toggle('btn-secondary', type !== 'business');
    document.getElementById('individualStats').classList.toggle('btn-primary', type === 'individual');
    document.getElementById('individualStats').classList.toggle('btn-secondary', type !== 'individual');

    // Update title here
    const statsTitle = document.querySelector('.card-header .h5');
    if (statsTitle) {
        statsTitle.textContent = `${type === 'business' ? 'Organisation' : 'Individual'} Statistics`;
    }

    // Load new statistics
    await loadStatistics(type);
}

/**
 * Load statistics from the server
 * @param {string} type - Type of statistics to load
 */
async function loadStatistics(type) {
    try {
        const response = await fetch(`/api/statistics/${type}`);
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        updateCharts(data);
        updateStatisticsTable(data, type);
    } catch (error) {
        console.error('Error loading statistics:', error);
        alert('Failed to load statistics. Please try again later.');
    }
}

/**
 * Update charts with new data
 * @param {Object} data - Statistics data
 */
function updateCharts(data) {
    const ctx = document.getElementById('statisticsChart')?.getContext('2d');
    if (!ctx) return;

    // Destroy existing chart if it exists
    if (currentChart) {
        currentChart.destroy();
    }

    const chartData = data.chartData;
    const pillarNames = ['Leadership', 'Data Governance', 'AI', 'Data Management'];

    currentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.map(d => d.month),
            datasets: pillarNames.map((pillar, index) => ({
                label: pillar,
                data: chartData.map(d => d[`pillar${index + 1}`]),
                borderColor: getChartColor(pillar),
                tension: 0.1
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 4,
                    title: {
                        display: true,
                        text: 'Score'
                    }
                }
            }
        }
    });
}

/**
 * Update statistics table
 * @param {Object} data - Statistics data
 * @param {string} type - Type of statistics
 */
function updateStatisticsTable(data, type) {
    const tableBody = document.getElementById('statsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = data.tableData.map(row => `
        <tr>
            <td>${row.pillar}</td>
            <td>${row.type}</td>
            <td>${row.avgScore.toFixed(1)}</td>
            <td>${row.completionRate.toFixed(1)}%</td>
            <td>${row.responses}</td>
            <td>${new Date(row.lastUpdated).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

/**
 * Handle settings button click
 */
function handleSettings() {
    // Initialise mainContent if it doesn't exist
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

    // Remove existing settings container if it exists
    const existingSettings = document.getElementById('settingsContainer');
    if(existingSettings) {
        existingSettings.remove();
    }

    // Create settings container
    const settingsContainer = document.createElement('div');
    settingsContainer.id = 'settingsContainer';
    settingsContainer.className = 'container mb-5';

    settingsContainer.innerHTML = `
        <div class="stats-fade-in">
            <h2 class="mx-auto p-3">System Settings</h2>
            <div class="row g-4">
                <!-- General Settings Card -->
                <div class="col-12 col-lg-6">
                    <div class="card shadow-sm">
                        <div class="card-body">
                            <h5 class="card-title mb-3">General Settings</h5>
                            <div class="mb-3">
                                <label class="form-label">System Language</label>
                                <select class="form-select">
                                    <option value="en">English</option>
                                    <option value="es">Spanish</option>
                                    <option value="fr">French</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Time Zone</label>
                                <select class="form-select">
                                    <option value="UTC">UTC</option>
                                    <option value="EST">Eastern Time</option>
                                    <option value="PST">Pacific Time</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Payment Settings Card -->
                <div class="col-12 col-lg-6">
                    <div class="card shadow-sm">
                        <div class="card-body">
                            <h5 class="card-title mb-3">Payment Settings</h5>
                            <div class="mb-3">
                                <label class="form-label">Default Currency</label>
                                <select class="form-select">
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Payment Method</label>
                                <div class="card mb-2">
                                    <div class="card-body py-2">
                                        <div class="form-check">
                                            <input class="form-check-input" type="radio" name="paymentMethod" id="creditCard" checked>
                                            <label class="form-check-label" for="creditCard">
                                                Credit Card
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div class="card mb-2">
                                    <div class="card-body py-2">
                                        <div class="form-check">
                                            <input class="form-check-input" type="radio" name="paymentMethod" id="paypal">
                                            <label class="form-check-label" for="paypal">
                                                PayPal
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div class="card">
                                    <div class="card-body py-2">
                                        <div class="form-check">
                                            <input class="form-check-input" type="radio" name="paymentMethod" id="bankTransfer">
                                            <label class="form-check-label" for="bankTransfer">
                                                Bank Transfer
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Billing Cycle</label>
                                <select class="form-select">
                                    <option value="monthly">Monthly</option>
                                    <option value="quarterly">Quarterly</option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Save and Button -->
                <div class="col-12 text-end">
                    <button class="btn btn-primary" onclick="saveSettings(3000)">
                        Save Settings
                    </button>
                </div>
            </div>
        </div>
    `;
    mainContent.appendChild(settingsContainer);
}

function saveSettings() {
    alert('Settings saved!');
    location.reload();
}


/**
 * Get color for chart elements
 * @param {string} pillar - Pillar name
 * @returns {string} Color string
 */
function getChartColor(pillar) {
    const colors = {
        'Leadership': 'rgb(75, 192, 192)',
        'Data Governance': 'rgb(153, 102, 255)',
        'AI': 'rgb(255, 159, 64)',
        'Data Management': 'rgb(255, 99, 132)'
    };
    return colors[pillar] || 'rgb(75, 192, 192)';
}

// Initialise form handling when document loads
document.addEventListener('DOMContentLoaded', function() {
    // Initialize form submission handler
    const questionForm = document.querySelector('form');
    if (questionForm) {
        questionForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            try {
                const formData = new FormData(this);
                const response = await fetch('/addQuestion', {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) {
                    throw new Error('Failed to add question');
                }

                alert('Question added successfully');
                this.reset();

                // Refresh statistics if they're being displayed
                if (document.getElementById('maturityStats')) {
                    loadStatistics('business');
                }
            } catch (error) {
                console.error('Error adding question:', error);
                alert('Failed to add question. Please try again.');
            }
        });
    }
});

document.addEventListener('DOMContentLoaded', function() {
    // Initialize form submission handler
    const questionForm = document.querySelector('form');
    if (questionForm) {
        questionForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            try {
                const formData = new FormData(this);
                const response = await fetch('/addDepartment', {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) {
                    throw new Error('Failed to add new department');
                }

                alert('Department added successfully');
                this.reset();

            } catch (error) {
                console.error('Error adding department:', error);
                alert('Failed to add new department. Please try again.');
            }
        });
    }
});