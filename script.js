// script.js
async function init() {
  // load data
  const resp = await fetch('events.json');
  const events = await resp.json();

  // create map
  const map = L.map('map').setView([20, 0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  // cluster group
  const markers = L.markerClusterGroup();

  // events list container
  const list = document.getElementById('events-list');
  list.innerHTML = '';

  events.sort((a,b) => (b.date || '').localeCompare(a.date || ''));

  events.forEach(e => {
    // marker
    if (typeof e.lat === 'number' && typeof e.lon === 'number') {
      const m = L.marker([e.lat, e.lon]);
      const popupHtml = `
        <div style="max-width:260px">
          <div style="font-weight:700">${escapeHtml(e.summary)}</div>
          <div style="font-size:12px;color:#6b7280;margin-top:6px">${escapeHtml(e.date)} — ${escapeHtml(e.country)}</div>
          <div style="margin-top:6px"><a target="_blank" rel="noreferrer" href="${escapeHtml(e.source)}">Source</a></div>
        </div>`;
      m.bindPopup(popupHtml);
      markers.addLayer(m);
    }

    // list item
    const item = document.createElement('div');
    item.className = 'event';
    item.innerHTML = `
      <div class="meta">${escapeHtml(e.date)} — ${escapeHtml(e.country)}</div>
      <div class="summary">${escapeHtml(e.summary)}</div>
      <div style="margin-top:6px"><a target="_blank" rel="noreferrer" href="${escapeHtml(e.source)}">source</a></div>
    `;
    list.appendChild(item);
  });

  map.addLayer(markers);

  // fit bounds if we have coords
  const latLngs = events.filter(e => e.lat && e.lon).map(e => [e.lat, e.lon]);
  if (latLngs.length) {
    const bounds = L.latLngBounds(latLngs);
    map.fitBounds(bounds.pad(0.4));
  }
}

// small helper to avoid injection when injecting text
function escapeHtml(s){
  if(!s) return '';
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#039;');
}

document.addEventListener('DOMContentLoaded', init);
