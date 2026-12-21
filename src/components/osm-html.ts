// Halaman Leaflet + OpenStreetMap yang dimuat di dalam WebView.
// Isi popup dibuat dengan textContent, jadi teks dari pengguna tidak dijalankan sebagai HTML.

import { DIY_CENTER, Palette } from '@/constants/jelajah';

export type OsmMarker = {
  id: string;
  latitude: number;
  longitude: number;
  color: string;
  category: string;
  name: string;
  when: string;
  where: string;
  status: string;
};

export function buildOsmHtml(): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
<style>
  html, body, #map { height: 100%; margin: 0; background: ${Palette.bg}; font-family: sans-serif; }
  .pin { display: block; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg);
         border: 3px solid ${Palette.white}; box-shadow: 0 2px 6px rgba(0,0,0,.35); }
  .leaflet-popup-content-wrapper { background: #fff; color: #222; border-radius: 8px; padding: 0;
         box-shadow: 0 2px 10px rgba(0,0,0,.22); }
  .leaflet-popup-tip { background: #fff; box-shadow: none; }
  .leaflet-popup-content { margin: 0; width: 220px !important; line-height: 1.4; }
  .body { padding: 12px 14px; }
  .title { font-size: 15px; font-weight: 600; padding-right: 14px; margin-bottom: 4px; }
  .meta { font-size: 13px; color: #555; }
  .btn { display: block; width: 100%; border: 0; border-top: 1px solid #e5e5e5; background: none;
         padding: 11px 14px; text-align: left; font: inherit; font-size: 13px; font-weight: 600; color: ${Palette.accentDark}; }
  .fail { padding: 24px; text-align: center; color: ${Palette.inkSoft}; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
  integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<script>
(function () {
  function send(message) {
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(message));
  }
  if (!window.L) {
    document.getElementById('map').innerHTML = '<p class="fail">Peta tidak bisa dimuat. Periksa koneksi internet.</p>';
    return;
  }
  var map = L.map('map', { zoomControl: false }).setView([${DIY_CENTER.latitude}, ${DIY_CENTER.longitude}], 10);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  var layer = L.layerGroup().addTo(map);
  var byId = {};
  var openId = null;
  var picker = null;

  function line(parent, className, text) {
    var node = document.createElement('div');
    node.className = className;
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function popupFor(item) {
    var box = document.createElement('div');
    var body = line(box, 'body', '');
    line(body, 'title', item.name);
    line(body, 'meta', item.when);
    line(body, 'meta', item.where);
    line(body, 'meta', item.category + ', ' + item.status.toLowerCase());
    var button = document.createElement('button');
    button.className = 'btn';
    button.textContent = 'Lihat detail';
    button.onclick = function () { send({ type: 'detail', id: item.id }); };
    box.appendChild(button);
    return box;
  }

  function pinIcon(color) {
    var pin = document.createElement('span');
    pin.className = 'pin';
    pin.style.background = color;
    return L.divIcon({ className: '', html: pin, iconSize: [30, 36], iconAnchor: [15, 32], popupAnchor: [0, -30] });
  }

  window.setMarkers = function (list) {
    var reopen = openId;
    layer.clearLayers();
    byId = {};
    list.forEach(function (item) {
      var marker = L.marker([item.latitude, item.longitude], { icon: pinIcon(item.color) })
        .bindPopup(popupFor(item))
        .addTo(layer);
      marker.on('popupopen', function () { openId = item.id; });
      marker.on('popupclose', function () { if (openId === item.id) openId = null; });
      byId[item.id] = marker;
    });
    if (reopen && byId[reopen]) byId[reopen].openPopup();
  };

  window.focusMarker = function (id) {
    var marker = byId[id];
    if (!marker) return;
    map.setView(marker.getLatLng(), 15);
    marker.openPopup();
  };

  function pick(latlng) {
    send({ type: 'pick', latitude: latlng.lat, longitude: latlng.lng });
  }

  window.setPoint = function (point) {
    if (!point) {
      if (picker) { map.removeLayer(picker); picker = null; }
      return;
    }
    var latlng = L.latLng(point.latitude, point.longitude);
    if (!picker) {
      picker = L.marker(latlng, { icon: pinIcon('${Palette.accent}'), draggable: true }).addTo(map);
      picker.on('dragend', function () { pick(picker.getLatLng()); });
      map.setView(latlng, 15);
    } else {
      picker.setLatLng(latlng);
      if (!map.getBounds().contains(latlng)) map.panTo(latlng);
    }
  };

  window.enablePicker = function () {
    map.off('click');
    map.on('click', function (e) { pick(e.latlng); });
  };

  send({ type: 'ready' });
})();
</script>
</body>
</html>`;
}
