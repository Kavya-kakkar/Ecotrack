function switchTab(tab) {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('tab-login').classList.remove('active');
    document.getElementById('tab-signup').classList.remove('active');

    document.getElementById(`${tab}-form`).classList.remove('hidden');
    document.getElementById(`tab-${tab}`).classList.add('active');
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');
    
    try {
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.detail || 'Login failed');
        }

        localStorage.setItem('token', data.access_token);
        window.location.href = '/app/dashboard.html';
    } catch (error) {
        errorDiv.textContent = error.message;
    }
});

document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('signup-username').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const errorDiv = document.getElementById('signup-error');

    try {
        await apiFetch('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
        
        // Auto login after signup
        switchTab('login');
        document.getElementById('login-username').value = username;
        document.getElementById('login-password').value = password;
        alert("Signup successful. Please login.");
    } catch (error) {
        errorDiv.textContent = error.message;
    }
});

// Check if already logged in
if (getAuthToken()) {
    window.location.href = '/app/dashboard.html';
}
