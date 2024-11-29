//Global variables
let mainContent = document.getElementById('mainContent');
let statsContainer = document.getElementById('statsOverview');
let userContainer = document.getElementById('userContainer');

//Chart Design Handling:
function createStatsOverview() {
    if(userContainer){
        userContainer.remove();
    }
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

    statsContainer = document.createElement('div');
    statsContainer.id = 'statsOverview';
    statsContainer.className = 'container mb-5';
    mainContent.appendChild(statsContainer);

    statsContainer.innerHTML = `
        <div class="stats-fade-in">
            <h2 class="mx-auto p-3">Stats Overview</h2>
            <div class="row g-5">
                <div class="col-12 col-md-6">
                    <div class="card shadow-sm chart-container">
                        <div class="card-body">
                            <h5 class="card-title">Product Distribution</h5>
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

// Function to update charts with new random data (experimental)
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

// Modified handleGenerateReport function (experimental)
function handleGenerateReport() {
    // Update the charts with new random data
    updateCharts();
}

//User Handling
//Adding users into the table. Deletes charts in order to save some space for User Table
function handleAddUser(){
    if(statsContainer){
        statsContainer.remove();
    }

    userContainer = document.createElement('div');
    userContainer.id = 'userContainer';
    userContainer.className = 'container mb-5';

    const userTable = `
        <div class="stats-fade-in">
            <h2 class="mx-auto p-3">User Management</h2>
            <div class="card shadow-sm">
                <div class="card-body">
                    <h5 class="card-title">User List</h5>
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Company Name</th>
                                    <th><label id="jobLevel">Job Level</label></th>
                                </tr>
                            </thead>
                            <tbody id="userTableBody">
                                <!-- Sample user data -->
                                <tr>
                                    <td>Maven</td>
                                    <td>John Doe</td>
                                    <td>
                                        <button class="btn btn-sm btn-primary">Edit</button>
                                        <button class="btn btn-sm btn-danger">Delete</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    userContainer.innerHTML = userTable;
    mainContent.appendChild(userContainer);
}

//Settings Design
function handleSettings() {
    // Initialize mainContent if it doesn't exist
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

    // Remove other views if they exist
    if(statsContainer) {
        statsContainer.remove();
    }
    if(userContainer) {
        userContainer.remove();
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
                            <div class="mb-3">
                                <label class="form-label"></label>
                                <div class="form-check form-switch">
                                </div>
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

                <!-- Save Button -->
                <div class="col-12 text-end">
                    <button class="btn btn-primary" onclick="saveSettings()">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    `;

    mainContent.appendChild(settingsContainer);
}

// Function to handle settings save (to be implemented)
function saveSettings() {
    // Add your save logic here
    alert('Settings saved successfully!');
}

