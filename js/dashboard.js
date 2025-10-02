// Dashboard Data
const dashboardData = [
    { name: "Masjid mamba' ul Irfan BCL", mac: "7076ff0324290000", status: "OK", loraagent: "OK", monitoringagent: "OK", project: "SWM Depok", update_at: "2025-09-29 14:09:46.23401" },
    { name: "Masjid Baiturrahman-Depok", mac: "7076ff0338f10000", status: "OK", loraagent: "OK", monitoringagent: "OK", project: "SWM Depok", update_at: "2025-09-29 14:09:46.42312" },
    { name: "TR2 - BGR - Masjid Nurul Irshad BSI", mac: "7076ff0324b40000", status: "OK", loraagent: "OK", monitoringagent: "OK", project: "SWM Depok", update_at: "2025-09-29 14:09:46.35830" },
    { name: "TR2 - BGR - Masjid Istiqomah BSI", mac: "7076ff0339240000", status: "OK", loraagent: "OK", monitoringagent: "OK", project: "SWM Depok", update_at: "2025-09-29 14:09:46.44366" },
    { name: "KPG02", mac: "feab223a0000", status: "Generated", loraagent: "OK", monitoringagent: "OK", project: "Tender Bank", update_at: "18/03/2022" },
    { name: "AKR02", mac: "feab334b", status: "Generated", loraagent: "OK", monitoringagent: "OK", project: "Cakruk Gateway", update_at: "18/03/2022" },
    { name: "KLB01", mac: "feab2213000", status: "Generated", loraagent: "OK", monitoringagent: "OK", project: "Umar Kayat", update_at: "18/03/2022" },
    { name: "KPC404", mac: "feab12290000", status: "Pending", loraagent: "OK", monitoringagent: "OK", project: "Brent Hissam", update_at: "06/06/2022" },
    { name: "BFT304", mac: "5endsendcode", status: "Generated", loraagent: "OK", monitoringagent: "OK", project: "Cakruk Gateway", update_at: "24/03/2022" },
    { name: "JCP304", mac: "feab3467", status: "Cancelled", loraagent: "OK", monitoringagent: "OK", project: "Jinn Senbern", update_at: "11/05/2022" },
    { name: "SRS05", mac: "feab2234", status: "Generated", loraagent: "OK", monitoringagent: "OK", project: "Tender Bank", update_at: "29/06/2022" },
    { name: "BHV02", mac: "5endcode", status: "Generated", loraagent: "OK", monitoringagent: "OK", project: "Cakruk Gateway", update_at: "05/06/2022" }
];

// Render Table
function renderTable(data) {
    const tbody = $('#tableBody');
    if (!tbody) return;
    
    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.mac}</td>
            <td>${getStatusBadge(item.status)}</td>
            <td>${getStatusBadge(item.loraagent)}</td>
            <td>${getStatusBadge(item.monitoringagent)}</td>
            <td>${item.project}</td>
            <td>${item.update_at}</td>
        </tr>
    `).join('');
}

// Sort Table
function sortTable(columnIndex) {
    const table = $('#dataTable');
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    let ascending = table.dataset.sortOrder !== 'asc';
    rows.sort((a, b) => {
        const aText = a.cells[columnIndex].textContent.trim();
        const bText = b.cells[columnIndex].textContent.trim();
        
        if (ascending) {
            return aText.localeCompare(bText, undefined, {numeric: true});
        } else {
            return bText.localeCompare(aText, undefined, {numeric: true});
        }
    });
    
    rows.forEach(row => tbody.appendChild(row));
    table.dataset.sortOrder = ascending ? 'asc' : 'desc';
}

// Filter Table
function filterTable() {
    const searchTerm = $('#searchBox').value.toLowerCase();
    const statusFilter = $('#filterStatus').value.toLowerCase();
    const rows = $$('#dataTable tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const statusCell = row.cells[2].textContent.toLowerCase();
        
        const matchSearch = text.includes(searchTerm);
        const matchStatus = !statusFilter || statusCell.includes(statusFilter);
        
        row.style.display = (matchSearch && matchStatus) ? '' : 'none';
    });
}

// Change Page
function changePage(direction) {
    const pages = $$('.page-btn');
    let currentPage = 1;
    
    pages.forEach((btn, index) => {
        if (btn.classList.contains('active')) {
            currentPage = index - 1; // -1 karena ada tombol « dan ‹
        }
    });
    
    // Implementasi pagination logic di sini
    console.log('Change page:', direction, 'Current:', currentPage);
}

// Update Summary Stats
function updateSummary() {
    const totalDevice = dashboardData.length;
    const totalOnline = dashboardData.filter(d => d.online === 1).length;
    const totalOK = dashboardData.filter(d => d.status === 'OK').length;
    
    if ($('#totalDevice')) $('#totalDevice').textContent = totalDevice;
    if ($('#totalOnline')) $('#totalOnline').textContent = totalOnline;
    if ($('#totalWeak')) $('#totalWeak').textContent = totalOK;
    if ($('#lastUpdate')) $('#lastUpdate').textContent = formatDate(new Date());
}