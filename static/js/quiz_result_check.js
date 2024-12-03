// quiz_results.js

// Constants for chart configuration
const CHART_COLORS = {
    completed: 'rgba(67, 64, 235, 0.77)', //Light Blue
    completedBorder: 'rgba(75, 192, 192, 1)',
    remaining: 'rgba(67, 64, 170, 0.2)', //Pastel blue
    remainingBorder: 'rgba(201, 203, 207, 1)'
};

// Function to initialize charts and visualizations
function initializeQuizResults(totalScore, maxScore) {
    const percentage = calculatePercentage(totalScore, maxScore);
    createCompletionChart(percentage);
    updateMaturityLevel(percentage);
}

// Calculate completion percentage
function calculatePercentage(totalScore, maxScore) {
    return (totalScore / maxScore) * 100;
}

// Create the completion pie chart
function createCompletionChart(percentage) {
    const ctx = document.getElementById('completionChart').getContext('2d');
    const remaining = 100 - percentage;

    return new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Completed', 'Remaining'],
            datasets: [{
                data: [percentage, remaining],
                backgroundColor: [
                    CHART_COLORS.completed,
                    CHART_COLORS.remaining
                ],
                borderColor: [
                    CHART_COLORS.completedBorder,
                    CHART_COLORS.remainingBorder
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.raw.toFixed(1)}%`;
                        }
                    }
                }
            }
        }
    });
}

// Update maturity level display
function updateMaturityLevel(percentage) {
    const levelElement = document.getElementById('maturity-level');
    if (!levelElement) return;

    const level = getMaturityLevel(percentage);
    levelElement.textContent = level;
}

// Determine maturity level based on percentage
function getMaturityLevel(percentage) {
    if (percentage >= 75) return "Advanced";
    if (percentage >= 50) return "Intermediate";
    if (percentage >= 25) return "Basic";
    if (percentage === 0) return "No maturity score";
    return "Initial";
}



// Initialize everything when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Get the values passed from Flask
    const totalScore = parseInt(document.getElementById('total-score-value')?.dataset.score || 0);
    const maxScore = parseInt(document.getElementById('max-score-value')?.dataset.score || 0);

    // Initialize the quiz results
    initializeQuizResults(totalScore, maxScore);
});