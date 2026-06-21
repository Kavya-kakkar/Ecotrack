let categoryChartInstance = null;
let trendChartInstance = null;

Chart.defaults.color = '#94A3B8';
Chart.defaults.font.family = 'Inter';

function updateCharts(summaryData) {
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    const trendCtx = document.getElementById('trendChart').getContext('2d');

    // Prepare Category Data
    const labels = Object.keys(summaryData.category_breakdown).map(l => l.charAt(0).toUpperCase() + l.slice(1));
    const data = Object.values(summaryData.category_breakdown);

    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }

    categoryChartInstance = new Chart(categoryCtx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#10B981', // primary
                    '#3B82F6', // blue
                    '#F59E0B', // yellow
                    '#EF4444'  // red
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' },
                title: { display: true, text: 'CO2 by Category', color: '#F8FAFC' }
            }
        }
    });

    // Prepare Trend Data
    const trendLabels = summaryData.weekly_trend.map(item => item.week);
    const trendData = summaryData.weekly_trend.map(item => item.amount);

    if (trendChartInstance) {
        trendChartInstance.destroy();
    }

    trendChartInstance = new Chart(trendCtx, {
        type: 'bar',
        data: {
            labels: trendLabels,
            datasets: [{
                label: 'Weekly CO2 (kg)',
                data: trendData,
                backgroundColor: '#10B981',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: '#334155' } },
                x: { grid: { display: false } }
            },
            plugins: {
                legend: { display: false },
                title: { display: true, text: 'Weekly Carbon Trend', color: '#F8FAFC' }
            }
        }
    });
}
