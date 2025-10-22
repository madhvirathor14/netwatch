// Sample shutdown data – jaise starting mein kuch add kar diya
let shutdowns = JSON.parse(localStorage.getItem('shutdowns')) || [
    { location: 'Kashmir', reason: 'Security', date: '2023-08-05', lat: 34.0837, lng: 74.7973 },
    { location: 'Delhi', reason: 'Political', date: '2023-12-15', lat: 28.7041, lng: 77.1025 }
];

// Save data to localStorage – jaise khud ka database
function saveShutdowns() {
    localStorage.setItem('shutdowns', JSON.stringify(shutdowns));
}

// Show different sections – basic function
function showSection(sectionId) {
    // Sab sections hide karo
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    // Jo chahiye wo show karo
    document.getElementById(sectionId + '-section').classList.add('active');
    
    // Agar map hai toh load karo
    if (sectionId === 'map') initMap();
    // Dashboard ke liye chart
    if (sectionId === 'dashboard') initChart();
    // News load karo
    if (sectionId === 'news') loadNews();
    // Archive show karo
    if (sectionId === 'portal') loadArchive();
}

// Map initialize karo – Leaflet use kar ke
function initMap() {
    const map = L.map('map').setView([20.5937, 78.9629], 5); // India center
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    
    // Sab shutdowns ke markers add karo
    shutdowns.forEach(s => {
        L.marker([s.lat, s.lng]).addTo(map).bindPopup(`<b>${s.location}</b><br>Reason: ${s.reason}<br>Date: ${s.date}`);
    });
}

// Report form submit – new shutdown add karo
document.getElementById('report-form').addEventListener('submit', function(e) {
    e.preventDefault(); // Page reload na ho
    
    // Form se data lo
    const newShutdown = {
        location: document.getElementById('location').value,
        reason: document.getElementById('reason').value,
        date: document.getElementById('date').value,
        lat: parseFloat(document.getElementById('lat').value),
        lng: parseFloat(document.getElementById('lng').value)
    };
    
    // Array mein add karo aur save karo
    shutdowns.push(newShutdown);
    saveShutdowns();
    
    // Alert dikhao
    alert('Report submitted!');
    
    // Form clear karo
    this.reset();
});

// Dashboard chart – Chart.js use kar ke
function initChart() {
    // Reasons count karo
    const reasons = {};
    shutdowns.forEach(s => {
        reasons[s.reason] = (reasons[s.reason] || 0) + 1;
    });
    
    // Chart banao
    const ctx = document.getElementById('chart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(reasons),
            datasets: [{
                label: 'Shutdowns by Reason',
                data: Object.values(reasons),
                backgroundColor: 'rgba(75, 192, 192, 0.6)'
            }]
        }
    });
    
    // Stats show karo
    document.getElementById('stats').textContent = `Total Shutdowns: ${shutdowns.length}`;
}

// News load karo – API se
async function loadNews() {
    try {
        // API call
        const response = await fetch('https://newsapi.org/v2/everything?q=internet+shutdown+India&apiKey=YOUR_NEWS_API_KEY');
        const data = await response.json();
        
        // List banao
        const list = document.getElementById('news-list');
        list.innerHTML = '';
        
        // Top 5 articles
        data.articles.slice(0, 5).forEach(article => {
            const li = document.createElement('li');
            li.innerHTML = `<a href="${article.url}" target="_blank">${article.title}</a>`;
            list.appendChild(li);
        });
    } catch (error) {
        // Error handle karo
        document.getElementById('news-list').innerHTML = '<li>Error loading news. Check API key.</li>';
    }
}

// Transparency portal – archive show karo
function loadArchive() {
    const list = document.getElementById('archive-list');
    list.innerHTML = '';
    
    // Sab shutdowns list mein
    shutdowns.forEach(s => {
        const li = document.createElement('li');
        li.textContent = `${s.location} - ${s.reason} - ${s.date}`;
        list.appendChild(li);
    });
}

// Page load hone par map show karo
window.onload = () => {
    showSection('map');
};