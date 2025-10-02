// Utility Functions

// DOM Selection
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Add Event Listener
const on = (element, event, handler) => {
    if (element) {
        element.addEventListener(event, handler);
    }
};

// Format Date
const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// Debounce Function
const debounce = (func, wait = 300) => {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
};

// Show Alert
const showAlert = (message, type = 'info') => {
    alert(message);
};

// Get Status Badge HTML
const getStatusBadge = (status) => {
    const statusClass = status.toLowerCase().replace(' ', '-');
    return `<span class="status-badge status-${statusClass}">${status}</span>`;
};