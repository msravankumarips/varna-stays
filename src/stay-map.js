// Real street map for each stay page (OpenStreetMap data, CARTO light tiles), tinted into the
// Varna palette: cream land, biscuit roads, olive labels, a terracotta pin for the stay and
// small brown dots for the other Varna homes. Scroll-zoom is off so page scrolling stays smooth.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { stays } from './data.js';

export function stayMaps(root = '') {
  document.querySelectorAll('.vmap').forEach((el) => {
    const lat = +el.dataset.lat, lng = +el.dataset.lng;
    const touch = matchMedia('(pointer: coarse)').matches;
    const map = L.map(el, {
      center: [lat, lng], zoom: 14, minZoom: 11, maxZoom: 17,
      scrollWheelZoom: false, dragging: !touch, tap: false, zoomControl: false, attributionControl: true,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd', maxZoom: 19, detectRetina: true,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',
    }).addTo(map);
    // the stay's neighbourhood: a soft area circle (we share the exact address after booking)
    L.circle([lat, lng], { radius: 650, color: '#964317', weight: 1.2, dashArray: '4 6', fillColor: '#bc6f45', fillOpacity: 0.1 }).addTo(map);
    const pin = L.divIcon({ className: 'vmap-pin', html: `<span class="vmap-pulse"></span><span class="vmap-dot"></span><span class="vmap-label">${el.dataset.name}<em>${el.dataset.area}</em></span>`, iconSize: [18, 18], iconAnchor: [9, 9] });
    L.marker([lat, lng], { icon: pin, keyboard: false }).addTo(map);
    stays.filter((s) => s.geo && (s.geo[0] !== lat || s.geo[1] !== lng)).forEach((s) => {
      const ic = L.divIcon({ className: 'vmap-other', html: `<span></span><a href="${root}stays/${s.slug}">${s.name}</a>`, iconSize: [12, 12], iconAnchor: [6, 6] });
      L.marker(s.geo, { icon: ic, keyboard: false }).addTo(map);
    });
    // a touch hint on phones: two fingers to move the map, one finger keeps scrolling the page
    if (touch) {
      el.insertAdjacentHTML('beforeend', '<span class="vmap-hint">Use two fingers to move the map</span>');
      el.addEventListener('touchstart', (e) => { if (e.touches.length > 1) { map.dragging.enable(); el.classList.remove('show-hint'); } else { map.dragging.disable(); el.classList.add('show-hint'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('show-hint'), 1400); } }, { passive: true });
      el.addEventListener('touchend', () => map.dragging.disable(), { passive: true });
    }
    setTimeout(() => map.invalidateSize(), 400);
  });
}
