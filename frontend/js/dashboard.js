const ACTIVITY_TYPES = {
    'transport': [
        { id: 'car_petrol', name: 'Car (Petrol)', unit: 'km' },
        { id: 'car_ev', name: 'Car (EV)', unit: 'km' },
        { id: 'bus', name: 'Bus', unit: 'km' },
        { id: 'flight_short', name: 'Flight (Short)', unit: 'km' },
        { id: 'train', name: 'Train', unit: 'km' }
    ],
    'food': [
        { id: 'meal_high_meat', name: 'High Meat Meal', unit: 'meals' },
        { id: 'meal_medium_meat', name: 'Medium Meat Meal', unit: 'meals' },
        { id: 'meal_vegetarian', name: 'Vegetarian Meal', unit: 'meals' },
        { id: 'meal_vegan', name: 'Vegan Meal', unit: 'meals' }
    ],
    'electricity': [
        { id: 'grid', name: 'Grid Power', unit: 'kWh' },
        { id: 'renewable', name: 'Renewable Power', unit: 'kWh' }
    ],
    'shopping': [
        { id: 'clothing', name: 'Clothing Item', unit: 'items' },
        { id: 'electronics', name: 'Electronics', unit: 'items' }
    ]
};

function getUsernameFromToken() {
    const token = getAuthToken();
    if (!token) return 'User';
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload).sub || 'User';
    } catch (e) {
        return 'User';
    }
}

function updateActivityTypes() {
    const category = document.getElementById('activity-category').value;
    const typeSelect = document.getElementById('activity-type');
    
    typeSelect.innerHTML = '';
    ACTIVITY_TYPES[category].forEach(type => {
        const option = document.createElement('option');
        option.value = type.id;
        option.textContent = type.name;
        option.dataset.unit = type.unit;
        typeSelect.appendChild(option);
    });
    
    updateUnit();
}

function updateUnit() {
    const typeSelect = document.getElementById('activity-type');
    const selectedOption = typeSelect.options[typeSelect.selectedIndex];
    if (selectedOption) {
        document.getElementById('activity-unit').value = selectedOption.dataset.unit;
    }
}

document.getElementById('activity-type').addEventListener('change', updateUnit);

// Add Activity submit handler
document.getElementById('activity-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const category = document.getElementById('activity-category').value;
    const type = document.getElementById('activity-type').value;
    const value = parseFloat(document.getElementById('activity-value').value);
    const unit = document.getElementById('activity-unit').value;
    const date = document.getElementById('activity-date').value;
    const msgDiv = document.getElementById('activity-msg');
    const btn = document.getElementById('btn-add-activity');

    btn.disabled = true;
    try {
        await apiFetch('/activities/', {
            method: 'POST',
            body: JSON.stringify({
                category,
                activity_type: type,
                value,
                unit,
                date
            })
        });
        
        msgDiv.textContent = 'Activity logged successfully!';
        msgDiv.className = 'msg-box text-highlight';
        document.getElementById('activity-form').reset();
        document.getElementById('activity-date').valueAsDate = new Date();
        updateActivityTypes();
        
        // Refresh dashboard data
        await loadDashboardData();
    } catch (error) {
        msgDiv.textContent = error.message;
        msgDiv.className = 'msg-box error-msg';
    } finally {
        btn.disabled = false;
        setTimeout(() => {
            msgDiv.textContent = '';
            msgDiv.className = 'msg-box';
        }, 3000);
    }
});

// Set Goal submit handler
document.getElementById('goal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const targetVal = parseFloat(document.getElementById('goal-target').value);
    const msgDiv = document.getElementById('goal-msg');
    const btn = document.getElementById('btn-set-goal');

    btn.disabled = true;
    try {
        const todayStr = new Date().toISOString().split('T')[0];
        const nextYear = new Date();
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        const nextYearStr = nextYear.toISOString().split('T')[0];

        await apiFetch('/dashboard/goal', {
            method: 'POST',
            body: JSON.stringify({
                target_carbon_per_day: targetVal,
                start_date: todayStr,
                end_date: nextYearStr
            })
        });
        
        msgDiv.textContent = 'Goal updated successfully!';
        msgDiv.className = 'msg-box text-highlight';
        document.getElementById('goal-form').reset();
        
        // Refresh dashboard data
        await loadDashboardData();
    } catch (error) {
        msgDiv.textContent = error.message;
        msgDiv.className = 'msg-box error-msg';
    } finally {
        btn.disabled = false;
        setTimeout(() => {
            msgDiv.textContent = '';
            msgDiv.className = 'msg-box';
        }, 3000);
    }
});

// Delete Activity handler
async function deleteActivity(activityId) {
    if (!confirm('Are you sure you want to delete this activity?')) return;
    try {
        await apiFetch(`/activities/${activityId}`, {
            method: 'DELETE'
        });
        await loadDashboardData();
    } catch (error) {
        alert('Failed to delete activity: ' + error.message);
    }
}

// Export CSV handler
async function exportToCSV() {
    const btn = document.getElementById('btn-export-csv');
    btn.disabled = true;
    try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/activities/export`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) throw new Error("Could not export activities");
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `carbon_footprint_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        alert('Export failed: ' + error.message);
    } finally {
        btn.disabled = false;
    }
}

// Load Leaderboard data
async function loadLeaderboard() {
    try {
        const leaderboardData = await apiFetch('/dashboard/leaderboard');
        const listContainer = document.getElementById('leaderboard-list');
        listContainer.innerHTML = '';
        
        if (leaderboardData.length === 0) {
            listContainer.innerHTML = '<li class="text-center text-muted">No entries yet</li>';
            return;
        }

        const currentUser = getUsernameFromToken();

        leaderboardData.forEach((user, index) => {
            const li = document.createElement('li');
            if (user.username === currentUser) {
                li.classList.add('current-user-rank');
            }
            li.innerHTML = `
                <div class="leaderboard-user">
                    <span class="leaderboard-rank-number">#${index + 1}</span>
                    <span class="leaderboard-name">${user.username} ${user.username === currentUser ? '(You)' : ''}</span>
                </div>
                <span class="leaderboard-score">${user.total_co2.toFixed(1)} kg</span>
            `;
            listContainer.appendChild(li);
        });
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        document.getElementById('leaderboard-list').innerHTML = '<li class="text-center error-msg">Failed to load rankings</li>';
    }
}

async function loadActivities() {
    try {
        const activities = await apiFetch('/activities/');
        const tbody = document.querySelector('#activities-table tbody');
        tbody.innerHTML = '';
        
        if (activities.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No activities logged yet.</td></tr>';
            return;
        }

        activities.forEach(act => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${act.date}</td>
                <td><span class="badge-category badge-${act.category}">${act.category}</span></td>
                <td>${act.activity_type.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</td>
                <td>${act.value} ${act.unit}</td>
                <td style="font-weight: 600;">${act.carbon_amount.toFixed(2)}</td>
                <td style="text-align: right;">
                    <button class="btn-delete" onclick="deleteActivity('${act.id}')" aria-label="Delete this activity">
                        <i data-lucide="trash-2"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        lucide.createIcons();
    } catch (error) {
        console.error('Error loading activities:', error);
    }
}

async function loadDashboardData() {
    try {
        const summary = await apiFetch('/dashboard/summary');
        const suggestionsData = await apiFetch('/dashboard/suggestions');
        
        // Update stats
        document.getElementById('total-co2').textContent = `${summary.total_co2_30d.toFixed(1)} kg`;
        document.getElementById('today-emitted').textContent = `${summary.today_co2.toFixed(1)} kg`;
        document.getElementById('daily-target').textContent = `${summary.daily_goal.toFixed(1)} kg`;
        
        // Update daily budget progress bar
        const progressPercent = Math.min((summary.today_co2 / summary.daily_goal) * 100, 100);
        const progressBar = document.getElementById('goal-progress-bar');
        const progressBadge = document.getElementById('goal-status-badge');
        const progressFooter = document.getElementById('goal-footer-message');
        
        progressBar.style.width = `${progressPercent}%`;
        
        if (summary.today_co2 > summary.daily_goal) {
            progressBar.className = 'progress-bar danger';
            progressBadge.textContent = 'Limit Exceeded';
            progressBadge.className = 'goal-badge danger';
            progressFooter.textContent = 'You have exceeded your daily emission target. Try to opt for green alternatives.';
            progressFooter.style.color = 'var(--danger)';
        } else {
            progressBar.className = 'progress-bar safe';
            progressBadge.textContent = 'Safe';
            progressBadge.className = 'goal-badge safe';
            progressFooter.textContent = 'Awesome! You are currently within your daily carbon budget limit.';
            progressFooter.style.color = 'var(--primary)';
        }

        // Suggestions
        const suggestionsList = document.getElementById('suggestions-list');
        suggestionsList.innerHTML = '';
        suggestionsData.suggestions.forEach(sug => {
            const li = document.createElement('li');
            li.innerHTML = `<i data-lucide="info" style="display:inline-block; vertical-align:middle; width: 16px; height: 16px; margin-right: 8px;"></i> ${sug}`;
            suggestionsList.appendChild(li);
        });

        // Charts
        if (typeof updateCharts === 'function') {
            updateCharts(summary);
        }
        
        // Activities & Leaderboard
        await loadActivities();
        await loadLeaderboard();
        
        lucide.createIcons();
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Init
if (!getAuthToken()) {
    window.location.href = '/app/index.html';
} else {
    // Set username greeting
    const username = getUsernameFromToken();
    document.getElementById('user-greeting').innerHTML = `<i data-lucide="user"></i> Hi, ${username}`;
    
    document.getElementById('activity-date').valueAsDate = new Date();
    updateActivityTypes();
    loadDashboardData();
}
