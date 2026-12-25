// Инициализация карты
const map = L.map('map').setView([55.7558, 37.6173], 10);

// Вместо CartoDB
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

// Исторические данные (2016–2020)
const historicalData = [
    { year: 2016, month: 1, aqi: 85,  pm25: 35.0, pm10: 50.0, no2: 40.0, water: 120.0, co: 0.5,  so2: 5.0,  lat: 55.7558, lon: 37.6173, name: "Москва (центр)" },
    { year: 2016, month: 6, aqi: 60,  pm25: 22.0, pm10: 35.0, no2: 30.0, water: 150.0, co: 0.4,  so2: 4.0,  lat: 55.7558, lon: 37.6173, name: "Москва (центр)" },
    { year: 2017, month: 1, aqi: 90,  pm25: 40.0, pm10: 55.0, no2: 45.0, water: 110.0, co: 0.6,  so2: 6.0,  lat: 55.7558, lon: 37.6173, name: "Москва (центр)" },
    { year: 2018, month: 1, aqi: 95,  pm25: 42.0, pm10: 58.0, no2: 48.0, water: 105.0, co: 0.65, so2: 6.5,  lat: 55.7558, lon: 37.6173, name: "Москва (центр)" },
    { year: 2019, month: 1, aqi: 100, pm25: 45.0, pm10: 60.0, no2: 50.0, water: 100.0, co: 0.7,  so2: 7.0,  lat: 55.7558, lon: 37.6173, name: "Москва (центр)" },
    { year: 2020, month: 1, aqi: 80,  pm25: 32.0, pm10: 48.0, no2: 42.0, water: 115.0, co: 0.6,  so2: 6.0,  lat: 55.7558, lon: 37.6173, name: "Москва (центр)" },
    { year: 2020, month: 6, aqi: 45,  pm25: 15.0, pm10: 25.0, no2: 20.0, water: 190.0, co: 0.35, so2: 4.0,  lat: 55.85, lon: 37.45, name: "Северо-Запад" },
    { year: 2020, month: 6, aqi: 110, pm25: 48.0, pm10: 65.0, no2: 55.0, water: 95.0,  co: 0.8,  so2: 8.0,  lat: 55.65, lon: 37.75, name: "Юго-Восток" },
    { year: 2020, month: 6, aqi: 30,  pm25: 10.0, pm10: 18.0, no2: 15.0, water: 200.0, co: 0.2,  so2: 3.0,  lat: 55.75, lon: 37.85, name: "Восток" }
];

let currentLayer = 'air';
let markers = [];

// Цвет по значению
function getColor(value) {
    if (value < 50) return '#2ECC71';
    if (value < 100) return '#F1C40F';
    return '#E74C3C';
}

// Значение для текущего слоя
function getValueForLayer(record) {
    if (currentLayer === 'air') return record.aqi;
    if (currentLayer === 'water') return record.water;
    return record.co * 100;
}

// Заголовок для шторки
function getLayerTitle() {
    if (currentLayer === 'air') return 'Воздух · Москва';
    if (currentLayer === 'water') return 'Вода · Москва';
    return 'Выбросы · Москва';
}

// Отрисовка маркеров
function renderMarkers() {
    markers.forEach(m => map.removeLayer(m));
    markers = [];

    historicalData.forEach(record => {
        const value = getValueForLayer(record);
        const color = getColor(value);
        updateGradient(value);

        const circle = L.circleMarker([record.lat, record.lon], {
            radius: 24,
            fillColor: color,
            color: '#FFFFFF',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.65
        }).addTo(map);

       circle.on('click', () => {
    document.getElementById('sheetTitle').textContent = getLayerTitle();
    const aqiEl = document.getElementById('sheetAqi');
    const detailsEl = document.getElementById('sheetDetails');

    // Берём значение и цвет для текущего слоя
    const value = getValueForLayer(record);
    const color = getColor(value);

    // Ставим цвет текста такой же, как у круга
    aqiEl.style.color = color;

    updateGradient(value);

    if (currentLayer === 'air') {
        aqiEl.textContent = `AQI ${record.aqi}`;
        detailsEl.textContent = `PM2.5: ${record.pm25} · PM10: ${record.pm10} · NO2: ${record.no2}`;
    } else if (currentLayer === 'water') {
        aqiEl.textContent = `Река: ${record.water.toFixed(0)} м³/с`;
        detailsEl.textContent = `Данные за ${record.year} год`;
    } else {
        aqiEl.textContent = `CO: ${record.co} · SO2: ${record.so2}`;
        detailsEl.textContent = `Данные за ${record.year} год`;
    }
});

        markers.push(circle);
    });
}

// Смена слоя
function setLayer(layer, btn) {
    currentLayer = layer;
    document.querySelectorAll('.layer-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderMarkers();
}

    // Открыть настройки
function openSettings() {
    document.getElementById('settingsModal').style.display = 'block';
}

function closeSettings() {
    document.getElementById('settingsModal').style.display = 'none';
}

function toggleTheme() {
    const body = document.body;
    const btn = document.getElementById('themeToggle');
    body.classList.toggle('light-theme');
    if (body.classList.contains('light-theme')) {
        btn.textContent = 'Светлая';
    } 
    else {
        btn.textContent = 'Тёмная';
    }
}

function updateGradient(value) {
    const bar = document.getElementById('gradientBar');
    bar.className = 'gradient-bar';
    if (value < 50) bar.classList.add('gradient-green');
    else if (value < 100) bar.classList.add('gradient-yellow');
    else if (value < 150) bar.classList.add('gradient-orange');
    else if (value < 200) bar.classList.add('gradient-red');
    else bar.classList.add('gradient-purple');
}

const fishingSpots = [
    // Разрешённые места
    { lat: 55.75, lon: 37.62, allowed: true,  name: 'Москва-река (центр)' },
    { lat: 55.80, lon: 37.55, allowed: true,  name: 'Химкинское водохранилище' },
    { lat: 55.85, lon: 37.45, allowed: true,  name: 'Строгинская пойма' },
    { lat: 55.78, lon: 37.70, allowed: true,  name: 'Серебряный бор' },
    { lat: 55.72, lon: 37.60, allowed: true,  name: 'Борисовские пруды' },
    { lat: 55.68, lon: 37.55, allowed: true,  name: 'Царицынские пруды' },
    { lat: 55.82, lon: 37.65, allowed: true,  name: 'Яуза (север)' },
    { lat: 55.65, lon: 37.70, allowed: true,  name: 'Кузьминские пруды' },
    { lat: 55.90, lon: 37.50, allowed: true,  name: 'Клязьминское водохранилище' },
    { lat: 55.88, lon: 37.75, allowed: true,  name: 'Учинское водохранилище' },

    // Запрещённые места (загрязнение или запрет)
    { lat: 55.70, lon: 37.65, allowed: false, name: 'Москва-река (юг)' },
    { lat: 55.72, lon: 37.70, allowed: false, name: 'Яуза (центр)' },
    { lat: 55.60, lon: 37.60, allowed: false, name: 'Чертановский пруд' },
    { lat: 55.76, lon: 37.80, allowed: false, name: 'Пруд в Перово' },
    { lat: 55.83, lon: 37.80, allowed: false, name: 'Пруд в Медведково' }
];

fishingSpots.forEach(spot => {
    const icon = L.icon({
        iconUrl: spot.allowed ? 'img/fish_ok.png' : 'img/fish_no.png',
        iconSize: [24, 24]
    });
    L.marker([spot.lat, spot.lon], { icon: icon })
        .addTo(map)
        .bindPopup(`<b>${spot.name}</b><br>${spot.allowed ? 'Рыбалка разрешена' : 'Рыбалка запрещена'}`);
});




// Первичная отрисовка
renderMarkers();
