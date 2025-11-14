let rawData = []; // Menyimpan data asli
let myTrendChart, myCategoryChart, myPaymentChart; // Variabel untuk Chart instances

// 1. Fungsi Load Data
async function loadData() {
    try {
        const response = await fetch('sales_data.json');
        rawData = await response.json();
        
        populateFilter();
        updateDashboard('all'); 
    } catch (error) {
        console.error("Gagal memuat data:", error);
    }
}

// 2. Isi Dropdown Filter
function populateFilter() {
    const categories = [...new Set(rawData.map(item => item.Category))];
    const filterSelect = document.getElementById('categoryFilter');
    
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        filterSelect.appendChild(option);
    });

    // Event Listener saat filter berubah
    filterSelect.addEventListener('change', (e) => {
        updateDashboard(e.target.value);
    });
}

// 3. Fungsi Utama Update Dashboard
function updateDashboard(selectedCategory) {
    // A. Filter Data
    const filteredData = selectedCategory === 'all' 
        ? rawData 
        : rawData.filter(item => item.Category === selectedCategory);

    // B. Update KPI Cards
    const totalAmount = filteredData.reduce((sum, item) => sum + item.Amount, 0);
    const totalProfit = filteredData.reduce((sum, item) => sum + item.Profit, 0);
    const totalQty = filteredData.reduce((sum, item) => sum + item.Quantity, 0);

    document.getElementById('totalAmount').textContent = `$${totalAmount.toLocaleString()}`;
    document.getElementById('totalProfit').textContent = `$${totalProfit.toLocaleString()}`;
    document.getElementById('totalQty').textContent = totalQty.toLocaleString();

    // C. Render Charts
    renderTrendChart(filteredData);
    renderCategoryChart(filteredData);
    renderPaymentChart(filteredData);
}

// --- Helper Functions untuk Chart ---

function renderTrendChart(data) {
    // Agregasi data berdasarkan Tahun
    const years = [...new Set(data.map(d => d.tahun))].sort();
    const amounts = years.map(y => {
        return data.filter(d => d.tahun === y).reduce((a, b) => a + b.Amount, 0);
    });

    const ctx = document.getElementById('trendChart').getContext('2d');
    
    if (myTrendChart) myTrendChart.destroy(); // Hapus chart lama sebelum buat baru

    myTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [{
                label: 'Total Penjualan',
                data: amounts,
                borderColor: '#0d6efd',
                tension: 0.3,
                fill: true
            }]
        }
    });
}

function renderCategoryChart(data) {
    // Agregasi data berdasarkan Sub-Kategori (Top 5)
    const subCats = [...new Set(data.map(d => d['Sub-Category']))];
    const profits = subCats.map(sc => {
        return data.filter(d => d['Sub-Category'] === sc).reduce((a, b) => a + b.Profit, 0);
    });

    const ctx = document.getElementById('categoryChart').getContext('2d');
    if (myCategoryChart) myCategoryChart.destroy();

    myCategoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subCats,
            datasets: [{
                label: 'Profit',
                data: profits,
                backgroundColor: '#198754'
            }]
        }
    });
}

function renderPaymentChart(data) {
    const methods = [...new Set(data.map(d => d.PaymentMode))];
    const counts = methods.map(m => data.filter(d => d.PaymentMode === m).length);

    const ctx = document.getElementById('paymentChart').getContext('2d');
    if (myPaymentChart) myPaymentChart.destroy();

    myPaymentChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: methods,
            datasets: [{
                data: counts,
                backgroundColor: ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff']
            }]
        }
    });
}

// Jalankan saat halaman dimuat
loadData();