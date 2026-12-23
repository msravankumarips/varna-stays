// Real street map for each stay page (OpenStreetMap tiles), tinted into the
// Varna palette: cream land, biscuit roads, olive labels, a terracotta pin for the stay and
// small brown dots for the other Varna homes. Zoom with + / −, double-click or pinch; drag to move. The mouse wheel scrolls the page, not the map.
import L from 'leaflet';
import { stays } from './data.js';

// built as its own file (assets/map.js); its styles are imported in main.js
export function stayMaps(root = '') {
  document.querySelectorAll('.vmap').forEach((el) => {
    const lat = +el.dataset.lat, lng = +el.dataset.lng;
    const map = L.map(el, {
      center: [lat, lng], zoom: 14, minZoom: 11, maxZoom: 17,
      scrollWheelZoom: false, dragging: true, touchZoom: true, doubleClickZoom: true, tap: false, zoomControl: false, attributionControl: true,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
    }).addTo(map);
    // the stay's neighbourhood: a soft area circle (we share the exact address after booking)
    L.circle([lat, lng], { radius: 650, color: '#964317', weight: 1.2, dashArray: '4 6', fillColor: '#bc6f45', fillOpacity: 0.1 }).addTo(map);
    const pin = L.divIcon({ className: 'vmap-pin', html: `<span class="vmap-pulse"></span><span class="vmap-dot"></span><span class="vmap-label">${el.dataset.name}<em>${el.dataset.area}</em></span>`, iconSize: [18, 18], iconAnchor: [9, 9] });
    L.marker([lat, lng], { icon: pin, keyboard: false }).addTo(map);
    stays.filter((s) => s.geo && (s.geo[0] !== lat || s.geo[1] !== lng)).forEach((s) => {
      const ic = L.divIcon({ className: 'vmap-other', html: `<span></span><a href="${root}stays/${s.slug}">${s.name}</a>`, iconSize: [12, 12], iconAnchor: [6, 6] });
      L.marker(s.geo, { icon: ic, keyboard: false }).addTo(map);
    });
    setTimeout(() => map.invalidateSize(), 400);
  });
}
