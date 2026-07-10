// GPS Tracking Variables
let watchId = null;
let currentLocation = {
    latitude: null,
    longitude: null,
    accuracy: null,
    timestamp: null
};

// Start tracking location
function startTracking() {
    const statusElement = document.getElementById('status');
   
    if (!navigator.geolocation) {
        statusElement.textContent = '❌ Geolocation not supported on this device';
        statusElement.style.color = 'red';
        return;
    }

    statusElement.textContent = '⏳ Requesting location access...';
    statusElement.style.color = 'orange';

    // Watch position continuously
    watchId = navigator.geolocation.watchPosition(
        (position) => {
            currentLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: new Date().toLocaleTimeString()
            };

            // Update display
            document.getElementById('latitude').textContent = currentLocation.latitude.toFixed(6);
            document.getElementById('longitude').textContent = currentLocation.longitude.toFixed(6);
            document.getElementById('accuracy').textContent = Math.round(currentLocation.accuracy);
            document.getElementById('timestamp').textContent = currentLocation.timestamp;

            // Update status
            statusElement.textContent = '✅ Location tracking active';
            statusElement.style.color = 'green';

            // Enable buttons
            document.getElementById('stopBtn').disabled = false;
            document.getElementById('shareBtn').disabled = false;
            document.getElementById('startBtn').disabled = true;

            // Show map container
            document.getElementById('map-container').style.display = 'block';
            updateMapLink();

            // Save location to localStorage
            saveLocationHistory(currentLocation);
        },
        (error) => {
            handleLocationError(error, statusElement);
        },
        {
            enableHighAccuracy: true,  // Use GPS for better accuracy
            maximumAge: 0,              // Get fresh location
            timeout: 10000              // 10 second timeout
        }
    );
}

// Stop tracking location
function stopTracking() {
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }

    const statusElement = document.getElementById('status');
    statusElement.textContent = '⏹️ Location tracking stopped';
    statusElement.style.color = '#666';

    // Disable buttons
    document.getElementById('stopBtn').disabled = true;
    document.getElementById('shareBtn').disabled = true;
    document.getElementById('startBtn').disabled = false;
}

// Share location
function shareLocation() {
    if (!currentLocation.latitude || !currentLocation.longitude) {
        alert('❌ Location not available yet');
        return;
    }

    const lat = currentLocation.latitude;
    const lon = currentLocation.longitude;
    const mapUrl = `https://www.google.com/maps/@${lat},${lon},17z`;

    // Copy to clipboard
    navigator.clipboard.writeText(mapUrl).then(() => {
        alert(`✅ Location link copied!\n\n${mapUrl}\n\nYou can share this link with others.`);
    }).catch(() => {
        // Fallback if copy fails
        alert(`Location: ${lat}, ${lon}\n\nGoogle Maps: ${mapUrl}`);
    });
}

// Update Google Maps link
function updateMapLink() {
    if (currentLocation.latitude && currentLocation.longitude) {
        const mapUrl = `https://www.google.com/maps/@${currentLocation.latitude},${currentLocation.longitude},17z`;
        document.getElementById('mapLink').href = mapUrl;
    }
}

// Handle location errors
function handleLocationError(error, statusElement) {
    let errorMessage = '';
   
    switch(error.code) {
        case error.PERMISSION_DENIED:
            errorMessage = '❌ Location permission denied. Please enable in settings.';
            break;
        case error.POSITION_UNAVAILABLE:
            errorMessage = '❌ Location not available. Try moving outside or waiting.';
            break;
        case error.TIMEOUT:
            errorMessage = '❌ Location request timeout. Try again.';
            break;
        default:
            errorMessage = '❌ Unknown error: ' + error.message;
    }

    statusElement.textContent = errorMessage;
    statusElement.style.color = 'red';
    console.error('Geolocation error:', error);
}

// Save location history to localStorage
function saveLocationHistory(location) {
    try {
        let history = JSON.parse(localStorage.getItem('locationHistory')) || [];
       
        // Keep only last 100 locations
        if (history.length >= 100) {
            history.shift();
        }
       
        history.push({
            ...location,
            savedAt: new Date().toISOString()
        });
       
        localStorage.setItem('locationHistory', JSON.stringify(history));
    } catch (e) {
        console.warn('Could not save location history:', e);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('📍 Phone Locater App Loaded');
    console.log('Click "Start Tracking" to begin');
});
