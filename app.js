// Configuración del modelo de Teachable Machine
const TM_MODEL_URL = "https://teachablemachine.withgoogle.com/models/QaJO-1FtW/";
let model = null;
let webcam = null;
let isScanning = false;
let scanInterval = null;
let consecutiveMatches = 0;
const REQUIRED_MATCHES = 5; // 5 frames consecutivos (~1 seg) para evitar falsos positivos
const CONFIDENCE_THRESHOLD = 0.85;

// Estado del juego
let gameState = JSON.parse(localStorage.getItem('vallartaGoState')) || JSON.parse(JSON.stringify(DEFAULT_STATE));
let selectedLocation = null;
let map = null;
let playerMarker = null;
let locationMarkers = {};

// Sonidos (Base64 cortos para funcionalidad inmediata sin archivos externos)
const SOUNDS = {
    click: new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU"), // Placeholder, se recomienda reemplazar con URLs reales o archivos locales
    success: new Audio("data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=") // Placeholder
};
// Nota: Para producción, reemplaza los base64 con rutas reales: 'assets/success.mp3'

const app = {
    init: async () => {
        app.loadState();
        app.initMap();
        app.initGPS();
        app.setupUI();
        await app.loadModel();
    },

    loadState: () => {
        document.getElementById('player-xp').textContent = `${gameState.xp} XP`;
        document.getElementById('player-level').textContent = `Nv. ${gameState.level}`;
        document.getElementById('sound-status').textContent = gameState.soundEnabled ? "ON" : "OFF";
    },

    saveState: () => {
        localStorage.setItem('vallartaGoState', JSON.stringify(gameState));
        app.loadState();
    },

    initMap: () => {
        // Centro inicial en Puerto Vallarta
        map = L.map('map', { zoomControl: false }).setView([20.6097, -105.2345], 15);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);

        // Añadir marcadores de lugares
        LOCATIONS.forEach(loc => {
            const isDiscovered = gameState.discovered.includes(loc.id);
            const iconClass = isDiscovered ? 'custom-marker discovered' : 'custom-marker';
            const iconHtml = `<div class="${iconClass}">?</div>`;
            
            const customIcon = L.divIcon({
                html: iconHtml,
                className: 'custom-div-icon',
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            });

            const marker = L.marker([loc.lat, loc.lng], { icon: customIcon }).addTo(map);
            marker.on('click', () => app.openScanner(loc));
            locationMarkers[loc.id] = marker;
        });
    },

    initGPS: () => {
        if (!navigator.geolocation) {
            alert("Tu navegador no soporta geolocalización.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                app.updatePlayerPosition(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.warn("GPS error:", error);
                alert("No se pudo obtener tu ubicación. Asegúrate de dar permisos y usar HTTPS.");
            },
            { enableHighAccuracy: true }
        );

        // Actualización continua
        navigator.geolocation.watchPosition((position) => {
            app.updatePlayerPosition(position.coords.latitude, position.coords.longitude);
        }, null, { enableHighAccuracy: true });

        document.getElementById('gps-btn').addEventListener('click', () => {
            if (playerMarker) {
                map.setView(playerMarker.getLatLng(), 16);
            }
        });
    },

    updatePlayerPosition: (lat, lng) => {
        if (!playerMarker) {
            const playerIcon = L.divIcon({
                html: '<div style="background:#2196F3; border:3px solid white; border-radius:50%; width:20px; height:20px; box-shadow:0 0 10px #2196F3;"></div>',
                className: 'player-div-icon',
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });
            playerMarker = L.marker([lat, lng], { icon: playerIcon }).addTo(map);
            map.setView([lat, lng], 16);
        } else {
            playerMarker.setLatLng([lat, lng]);
        }
    },

    loadModel: async () => {
        try {
            const modelURL = TM_MODEL_URL + "model.json";
            const metadataURL = TM_MODEL_URL + "metadata.json";
            model = await tmImage.load(modelURL, metadataURL);
            console.log("Modelo de IA cargado exitosamente.");
        } catch (error) {
            console.error("Error cargando el modelo:", error);
            alert("Error al cargar el modelo de reconocimiento. Verifica tu conexión.");
        }
    },

    setupUI: () => {
        document.getElementById('menu-btn').addEventListener('click', () => {
            document.getElementById('side-menu').classList.remove('hidden');
            app.playSound('click');
        });
        document.getElementById('close-menu').addEventListener('click', () => {
            document.getElementById('side-menu').classList.add('hidden');
        });
        document.getElementById('close-scanner').addEventListener('click', app.stopScanner);
        document.getElementById('close-discovery').addEventListener('click', () => {
            document.getElementById('discovery-modal').classList.add('hidden');
            app.stopScanner();
        });
        document.getElementById('close-collection').addEventListener('click', () => {
            document.getElementById('collection-modal').classList.add('hidden');
        });
    },

    openScanner: (location) => {
        if (gameState.discovered.includes(location.id)) {
            alert("¡Ya descubriste este lugar! Revisa tu colección.");
            return;
        }

        selectedLocation = location;
        document.getElementById('scanner-target').textContent = `Buscando: ${location.name}`;
        document.getElementById('scanner-modal').classList.remove('hidden');
        consecutiveMatches = 0;
        
        app.startCamera();
    },

    startCamera: async () => {
        if (!model) return;

        try {
            webcam = new tmImage.Webcam(300, 300, true); // width, height, flip
            await webcam.setup();
            await webcam.play();
            document.getElementById('webcam-container').appendChild(webcam.canvas);
            isScanning = true;
            app.loop();
        } catch (err) {
            console.error("Error de cámara:", err);
            document.getElementById('scanner-feedback').textContent = "Error: No se pudo acceder a la cámara. Verifica permisos y HTTPS.";
        }
    },

    stopScanner: () => {
        isScanning = false;
        if (webcam) {
            webcam.stop();
            document.getElementById('webcam-container').innerHTML = '';
        }
        document.getElementById('scanner-modal').classList.add('hidden');
        document.getElementById('confidence-fill').style.width = '0%';
        document.getElementById('confidence-text').textContent = 'Confianza: 0%';
        selectedLocation = null;
    },

    loop: async () => {
        if (!isScanning || !webcam || !selectedLocation) return;

        webcam.update();
        const predictions = await model.predict(webcam.canvas);
        
        // Ordenar predicciones por probabilidad
        predictions.sort((a, b) => b.probability - a.probability);
        const topPrediction = predictions[0];

        const confidence = Math.round(topPrediction.probability * 100);
        document.getElementById('confidence-fill').style.width = `${confidence}%`;
        document.getElementById('confidence-text').textContent = `Confianza: ${confidence}%`;

        // Lógica de validación estricta
        if (topPrediction.className === selectedLocation.tmClassName && topPrediction.probability >= CONFIDENCE_THRESHOLD) {
            consecutiveMatches++;
            document.getElementById('scanner-feedback').textContent = `¡Detectando ${selectedLocation.name}! Mantén la cámara estable...`;
            document.getElementById('scanner-feedback').style.color = "var(--success)";

            if (consecutiveMatches >= REQUIRED_MATCHES) {
                app.unlockLocation(selectedLocation);
            }
        } else {
            consecutiveMatches = 0;
            document.getElementById('scanner-feedback').textContent = `Escaneando... Apunta claramente al ${selectedLocation.name}`;
            document.getElementById('scanner-feedback').style.color = "var(--secondary)";
        }

        requestAnimationFrame(app.loop);
    },

    unlockLocation: (location) => {
        app.stopScanner();
        app.playSound('success');
        
        // Actualizar estado
        gameState.discovered.push(location.id);
        gameState.xp += location.xp;
        gameState.level = Math.floor(gameState.xp / 200) + 1;
        app.saveState();

        // Actualizar marcador en mapa
        locationMarkers[location.id].setIcon(L.divIcon({
            html: '<div class="custom-marker discovered">✓</div>',
            className: 'custom-div-icon',
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        }));

        // Mostrar ficha
        document.getElementById('discovery-title').textContent = `¡${location.name} Descubierto!`;
        document.getElementById('discovery-img').src = location.image;
        document.getElementById('discovery-category').textContent = location.category;
        document.getElementById('discovery-desc').textContent = location.description;
        document.getElementById('discovery-importance').textContent = location.importance;
        document.getElementById('discovery-fact').textContent = location.fact;
        document.getElementById('xp-gained').textContent = location.xp;
        
        document.getElementById('discovery-modal').classList.remove('hidden');
    },

    showCollection: () => {
        document.getElementById('side-menu').classList.add('hidden');
        const grid = document.getElementById('collection-grid');
        grid.innerHTML = '';

        LOCATIONS.forEach(loc => {
            const isDiscovered = gameState.discovered.includes(loc.id);
            const div = document.createElement('div');
            div.className = `collection-item ${isDiscovered ? 'discovered' : 'locked'}`;
            
            if (isDiscovered) {
                div.innerHTML = `
                    <img src="${loc.image}" alt="${loc.name}">
                    <h4>${loc.name}</h4>
                    <span class="badge">${loc.category}</span>
                `;
            } else {
                div.innerHTML = `
                    <div style="height:80px; background:#ccc; border-radius:5px; display:flex; align-items:center; justify-content:center;">🔒</div>
                    <h4>???</h4>
                    <span class="badge">BLOQUEADO</span>
                `;
            }
            grid.appendChild(div);
        });

        document.getElementById('collection-modal').classList.remove('hidden');
    },

    showCategories: () => {
        alert("Sistema de categorías implementado. Las categorías POCO COMÚN, RARO y LEGENDARIO se desbloquearán al alcanzar niveles 3, 5 y 10 respectivamente. (Lógica lista para expandir en data.js)");
    },

    toggleSound: () => {
        gameState.soundEnabled = !gameState.soundEnabled;
        app.saveState();
        document.getElementById('sound-status').textContent = gameState.soundEnabled ? "ON" : "OFF";
    },

    playSound: (type) => {
        if (!gameState.soundEnabled) return;
        // Aquí se reproducirían los sonidos reales. 
        // Ejemplo: SOUNDS[type].play().catch(e => console.log("Audio play failed", e));
    },

    resetProgress: () => {
        if (confirm("¿Estás seguro de borrar todo tu progreso? Esta acción no se puede deshacer.")) {
            localStorage.removeItem('vallartaGoState');
            location.reload();
        }
    }
};

// Iniciar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', app.init);
