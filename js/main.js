// Main JavaScript - Initialize everything

document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard loaded successfully!');
    
    // Initialize Dashboard
    initDashboard();
    
    // Setup Event Listeners
    setupEventListeners();
});

// Initialize Dashboard
function initDashboard() {
    // Render table with initial data
    renderTable(dashboardData);
    
    // Update summary statistics
    updateSummary();
}

// Setup Event Listeners
function setupEventListeners() {
    // Hamburger Menu
    const hamburger = $('#hamburgerMenu');
    if (hamburger) {
        on(hamburger, 'click', () => {
            alert('Menu akan dibuka (implementasi sidebar)');
        });
    }
    
    // Search Box with debounce
    const searchBox = $('#searchBox');
    if (searchBox) {
        on(searchBox, 'input', debounce(filterTable, 300));
    }
    
    // Filter Status
    const filterStatus = $('#filterStatus');
    if (filterStatus) {
        on(filterStatus, 'change', filterTable);
    }
    
    // Search Button
    const btnSearch = $('#btnSearch');
    if (btnSearch) {
        on(btnSearch, 'click', () => {
            filterTable();
            showAlert('Pencarian berhasil!', 'success');
        });
    }
    
    // Add Data Button
    const btnAdd = $('#btnAdd');
    if (btnAdd) {
        on(btnAdd, 'click', () => {
            showAlert('Form tambah data akan dibuka', 'info');
            // Implementasi form tambah data
        });
    }
    
    // Date Filters
    const startDate = $('#startDate');
    const endDate = $('#endDate');
    
    if (startDate && endDate) {
        on(startDate, 'change', () => {
            console.log('Start date:', startDate.value);
        });
        
        on(endDate, 'change', () => {
            console.log('End date:', endDate.value);
        });
    }
    
    // User Icon Click
    const userIcon = $('.user-icon');
    if (userIcon) {
        on(userIcon, 'click', () => {
            const confirm = window.confirm('Apakah Anda ingin logout?');
            if (confirm) {
                window.location.href = 'index.html';
            }
        });
    }
}

// Handle window resize
window.addEventListener('resize', debounce(() => {
    console.log('Window resized');
}, 300));