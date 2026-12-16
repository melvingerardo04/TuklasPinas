// Interactive Philippines Leaflet Map & Geolocation Helper

import { PROVINCES_81 } from './provinces.js';

export function distanceKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export class PhilippinesMapController {
    constructor() {
        this.map = null;
        this.markersLayer = null;
        this.userMarker = null;
    }

    destroy() {
        if (this.map) {
            this.map.remove();
            this.map = null;
            this.markersLayer = null;
            this.userMarker = null;
        }
    }

    mount(containerId, { visitedIds, itineraryProvinceIds, userLocation, onSelectProvince, onToggleVisited }) {
        const el = document.getElementById(containerId);
        if (!el || typeof L === 'undefined') return;

        this.destroy();

        this.map = L.map(containerId, {
            center: [12.35, 122.4],
            zoom: 6,
            minZoom: 5,
            maxZoom: 12,
            scrollWheelZoom: false
        });

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        this.markersLayer = L.layerGroup().addTo(this.map);
        this.renderMarkers({ visitedIds, itineraryProvinceIds, userLocation, onSelectProvince, onToggleVisited });
    }

    renderMarkers({ visitedIds, itineraryProvinceIds, userLocation, onSelectProvince, onToggleVisited }) {
        if (!this.map || !this.markersLayer) return;
        this.markersLayer.clearLayers();

        const visitedSet = new Set(visitedIds);
        const featuredSet = new Set(itineraryProvinceIds);

        PROVINCES_81.forEach((prov) => {
            const isVisited = visitedSet.has(prov.id);
            const hasItinerary = featuredSet.has(prov.id);
            const color = isVisited ? '#0f766e' : hasItinerary ? '#0d6e8a' : '#8a99a8';
            const radius = isVisited || hasItinerary ? 7.5 : 5.5;

            const marker = L.circleMarker([prov.lat, prov.lng], {
                radius,
                fillColor: color,
                color: '#ffffff',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.92
            });

            const dist = userLocation
                ? distanceKm(userLocation.lat, userLocation.lng, prov.lat, prov.lng)
                : null;

            const popupEl = document.createElement('div');
            popupEl.className = 'map-popup';
            popupEl.innerHTML = `
                <h4>${prov.name}</h4>
                <p><strong>${prov.island}</strong> &middot; ${prov.region}${dist !== null ? ` &middot; <span class="mono">${dist} km away</span>` : ''}</p>
                <p>${prov.highlight}</p>
                <div class="map-popup-actions">
                    <button type="button" class="btn btn-xs ${isVisited ? 'btn-emerald' : 'btn-secondary'}" data-popup-visit>
                        ${isVisited ? '✓ Visited' : '+ Mark Visited'}
                    </button>
                    <button type="button" class="btn btn-xs btn-primary" data-popup-itineraries>
                        ${hasItinerary ? 'View Itineraries' : 'Explore Province'}
                    </button>
                </div>
            `;

            popupEl.querySelector('[data-popup-visit]').addEventListener('click', () => {
                onToggleVisited(prov.id);
            });
            popupEl.querySelector('[data-popup-itineraries]').addEventListener('click', () => {
                onSelectProvince(prov);
            });

            marker.bindPopup(popupEl, { maxWidth: 260 });
            marker.bindTooltip(`${prov.name} (${prov.region})`, { direction: 'top', offset: [0, -6] });
            marker.addTo(this.markersLayer);
        });

        if (this.userMarker) {
            this.map.removeLayer(this.userMarker);
            this.userMarker = null;
        }

        if (userLocation) {
            this.userMarker = L.circleMarker([userLocation.lat, userLocation.lng], {
                radius: 9,
                fillColor: '#d97706',
                color: '#ffffff',
                weight: 3,
                opacity: 1,
                fillOpacity: 1
            })
                .bindTooltip(`Your location: ${userLocation.label}`, { permanent: false, direction: 'top' })
                .addTo(this.map);
        }
    }

    focusProvince(prov) {
        if (!this.map || !prov) return;
        this.map.flyTo([prov.lat, prov.lng], 8, { duration: 0.7 });
    }
}
