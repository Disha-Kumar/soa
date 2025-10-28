const API_BASE = window.location.origin;

// Load initial data when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadSystemStatus();
    loadMedicines();
    loadInventory();
    loadUsers();
});

// Load system status
async function loadSystemStatus() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        document.getElementById('api-status').textContent = data.status;
    } catch (error) {
        document.getElementById('api-status').textContent = 'Offline';
    }
}

// Load medicines count
async function loadMedicines() {
    try {
        const response = await fetch(`${API_BASE}/api/medicines`);
        const data = await response.json();
        document.getElementById('medicine-count').textContent = data.length;
    } catch (error) {
        document.getElementById('medicine-count').textContent = 'Error';
    }
}

// Load inventory count
async function loadInventory() {
    try {
        const response = await fetch(`${API_BASE}/api/inventory`);
        const data = await response.json();
        document.getElementById('inventory-count').textContent = data.length;
    } catch (error) {
        document.getElementById('inventory-count').textContent = 'Error';
    }
}

// Load users count
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE}/api/users`);
        const data = await response.json();
        document.getElementById('user-count').textContent = data.length;
    } catch (error) {
        document.getElementById('user-count').textContent = 'Error';
    }
}

// Refresh all data
function refreshData() {
    // Show loading state
    document.getElementById('api-status').textContent = '...';
    document.getElementById('medicine-count').textContent = '...';
    document.getElementById('inventory-count').textContent = '...';
    document.getElementById('user-count').textContent = '...';
    
    // Reload all data
    setTimeout(() => {
        loadSystemStatus();
        loadMedicines();
        loadInventory();
        loadUsers();
    }, 500);
    
    showNotification('Data refreshed successfully!', 'success');
}

// Test all endpoints
async function testAllEndpoints() {
    const endpoints = [
        { url: '/health', method: 'GET' },
        { url: '/api/medicines', method: 'GET' },
        { url: '/api/inventory', method: 'GET' },
        { url: '/api/users', method: 'GET' },
        { url: '/api/orders', method: 'GET' },
        { url: '/api/auth/login', method: 'POST' }
    ];
    
    showNotification('Testing all endpoints...', 'info');
    
    for (const endpoint of endpoints) {
        await testEndpoint(endpoint.url, endpoint.method);
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
    }
    
    showNotification('All endpoint tests completed!', 'success');
}

// Show system information
function showSystemInfo() {
    const info = {
        'Platform': 'SOA-Based Medicine Supply Chain',
        'Architecture': 'Microservices',
        'Services': '6 Core Services',
        'Status': 'Online',
        'Version': '1.0.0',
        'Last Updated': new Date().toLocaleString()
    };
    
    let infoHtml = '<div class="alert alert-info"><h5><i class="fas fa-info-circle me-2"></i>System Information</h5>';
    for (const [key, value] of Object.entries(info)) {
        infoHtml += `<strong>${key}:</strong> ${value}<br>`;
    }
    infoHtml += '</div>';
    
    document.getElementById('test-results').innerHTML = infoHtml + document.getElementById('test-results').innerHTML;
}

// Test individual endpoint
async function testEndpoint(endpoint, method) {
    const testResults = document.getElementById('test-results');
    
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        // Add sample data for POST requests
        if (method === 'POST' && endpoint === '/api/auth/login') {
            options.body = JSON.stringify({
                email: 'admin@example.com',
                password: 'test123'
            });
        }

        const response = await fetch(`${API_BASE}${endpoint}`, options);
        const data = await response.json();
        
        const resultHtml = `
            <div class="alert alert-${response.ok ? 'success' : 'danger'} alert-dismissible fade show">
                <strong>${method} ${endpoint}</strong> - Status: ${response.status}<br>
                <pre class="mt-2 mb-0" style="background: rgba(0,0,0,0.1); padding: 0.5rem; border-radius: 5px; font-size: 0.85rem;">${JSON.stringify(data, null, 2)}</pre>
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        testResults.innerHTML = resultHtml + testResults.innerHTML;
    } catch (error) {
        const resultHtml = `
            <div class="alert alert-danger alert-dismissible fade show">
                <strong>${method} ${endpoint}</strong> - Error: ${error.message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        testResults.innerHTML = resultHtml + testResults.innerHTML;
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Add some interactive features
document.addEventListener('DOMContentLoaded', function() {
    // Add click animation to stat cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'r':
                    e.preventDefault();
                    refreshData();
                    break;
                case 't':
                    e.preventDefault();
                    testAllEndpoints();
                    break;
                case 'i':
                    e.preventDefault();
                    showSystemInfo();
                    break;
            }
        }
    });
    
    // Show keyboard shortcuts info
    setTimeout(() => {
        showNotification('💡 Tip: Use Ctrl+R to refresh, Ctrl+T to test all APIs, Ctrl+I for system info', 'info');
    }, 2000);
});