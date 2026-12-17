/**
 * MapManager — Pengelola Peta Interaktif Leaflet
 * ---------------------------------------------------------------------------
 * Bertanggung jawab atas inisialisasi peta, pemilihan lapisan peta dasar,
 * pembuatan marker kustom berdasarkan status, tooltip hover, popup detail,
 * serta aksi fokus/zoom ke lokasi tertentu.
 */

window.ObservationApp = window.ObservationApp || {};

window.ObservationApp.MapManager = (function () {
  const STATUS_ICONS = {
    normal:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    waspada:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="8" x2="12" y2="13"></line><line x1="12" y1="16.5" x2="12.01" y2="16.5"></line></svg>',
    kritis:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTimestamp(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    }).format(date);
  }

  function createManager(containerId, statusConfig, callbacks) {
    let map = null;
    let markerLayer = null;
    const markersById = new Map();
    const locationsById = new Map();
    let activeId = null;

    function init() {
      const osmStandard = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      });

      const esriStreet = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 18,
          attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ'
        }
      );

      const esriSatellite = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 18,
          attribution: 'Tiles &copy; Esri &mdash; World Imagery'
        }
      );

      map = L.map(containerId, {
        center: [-2.4, 113.8],
        zoom: 5,
        minZoom: 4,
        layers: [osmStandard],
        zoomControl: false
      });

      L.control.zoom({ position: 'topright' }).addTo(map);
      L.control.scale({ position: 'bottomright', imperial: false }).addTo(map);
      L.control
        .layers(
          {
            'Peta Standar (OSM)': osmStandard,
            'Peta Jalan (Esri)': esriStreet,
            'Citra Satelit (Esri)': esriSatellite
          },
          null,
          { position: 'topright' }
        )
        .addTo(map);

      markerLayer = L.layerGroup().addTo(map);

      map.on('popupclose', function () {
        if (callbacks && typeof callbacks.onPopupClose === 'function') {
          callbacks.onPopupClose();
        }
      });
    }

    function createDivIcon(location, isActive) {
      const pulseMarkup = location.status === 'kritis' ? '<span class="obs-pulse"></span>' : '';
      const activeClass = isActive ? 'is-active' : '';
      const iconSvg = STATUS_ICONS[location.status] || STATUS_ICONS.normal;

      return L.divIcon({
        className: 'obs-marker-wrapper',
        html:
          pulseMarkup +
          '<div class="obs-pin pin-' +
          escapeHtml(location.status) +
          ' ' +
          activeClass +
          '">' +
          '<span class="obs-pin-inner">' +
          iconSvg +
          '</span>' +
          '</div>',
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -32],
        tooltipAnchor: [16, -18]
      });
    }

    function buildTooltipHtml(location) {
      const statusMeta = statusConfig[location.status] || statusConfig.normal;
      return (
        '<span class="tooltip-title">' +
        escapeHtml(location.name) +
        '</span>' +
        '<span class="tooltip-meta">' +
        escapeHtml(statusMeta.label) +
        ' &bull; Klik untuk detail lengkap</span>'
      );
    }

    function buildPopupHtml(location) {
      const statusMeta = statusConfig[location.status] || statusConfig.normal;
      const metricsHtml = (location.metrics || [])
        .map(function (metric) {
          return (
            '<div class="metric-box">' +
            '<span class="metric-label">' +
            escapeHtml(metric.label) +
            '</span>' +
            '<span class="metric-value">' +
            escapeHtml(metric.value) +
            '</span>' +
            '</div>'
          );
        })
        .join('');

      return (
        '<article class="popup-card">' +
        '<header class="popup-header">' +
        '<div class="popup-badges">' +
        '<span class="status-badge badge-' +
        escapeHtml(location.status) +
        '">' +
        '<span class="status-dot dot-' +
        escapeHtml(location.status) +
        '"></span>' +
        escapeHtml(statusMeta.label) +
        '</span>' +
        '<span class="popup-code">' +
        escapeHtml(location.code) +
        '</span>' +
        '</div>' +
        '<h3 class="popup-title">' +
        escapeHtml(location.name) +
        '</h3>' +
        '<div class="popup-coords">' +
        escapeHtml(location.lat.toFixed(4)) +
        ', ' +
        escapeHtml(location.lng.toFixed(4)) +
        ' (' +
        escapeHtml(location.dms) +
        ') &bull; ' +
        escapeHtml(location.province) +
        '</div>' +
        '</header>' +
        '<div class="popup-body">' +
        (metricsHtml ? '<div class="popup-metrics">' + metricsHtml + '</div>' : '') +
        '<div>' +
        '<div class="popup-section-label">Ringkasan Pengamatan</div>' +
        '<p class="popup-summary">' +
        escapeHtml(location.summary) +
        '</p>' +
        '</div>' +
        '<div class="popup-action-box action-' +
        escapeHtml(location.status) +
        '">' +
        '<div class="popup-section-label">Catatan Tindakan Manajer Wilayah</div>' +
        '<p class="popup-action-text">' +
        escapeHtml(location.actionNote) +
        '</p>' +
        '</div>' +
        '</div>' +
        '<footer class="popup-footer">' +
        '<div><strong>Pembaruan Terakhir:</strong> ' +
        escapeHtml(formatTimestamp(location.lastUpdated)) +
        '</div>' +
        '<div><strong>Sumber Koordinat:</strong> ' +
        escapeHtml(location.coordinateSource) +
        '</div>' +
        '</footer>' +
        '</article>'
      );
    }

    function renderMarkers(locations) {
      if (!markerLayer) return;

      markerLayer.clearLayers();
      markersById.clear();
      locationsById.clear();

      locations.forEach(function (loc) {
        locationsById.set(loc.id, loc);
        const marker = L.marker([loc.lat, loc.lng], {
          icon: createDivIcon(loc, loc.id === activeId),
          title: loc.name
        });

        marker.bindTooltip(buildTooltipHtml(loc), {
          direction: 'top',
          className: 'obs-tooltip',
          opacity: 0.96
        });

        marker.bindPopup(buildPopupHtml(loc), {
          maxWidth: 330,
          autoPanPaddingTopLeft: [24, 64],
          autoPanPaddingBottomRight: [24, 32]
        });

        marker.on('click', function () {
          setActiveMarker(loc.id);
          if (callbacks && typeof callbacks.onMarkerSelect === 'function') {
            callbacks.onMarkerSelect(loc.id);
          }
        });

        marker.addTo(markerLayer);
        markersById.set(loc.id, marker);
      });
    }

    function setActiveMarker(locationId) {
      const previousId = activeId;
      activeId = locationId;

      if (previousId && markersById.has(previousId)) {
        const prevLoc = locationsById.get(previousId);
        if (prevLoc) {
          markersById.get(previousId).setIcon(createDivIcon(prevLoc, false));
        }
      }

      if (activeId && markersById.has(activeId)) {
        const nextLoc = locationsById.get(activeId);
        if (nextLoc) {
          markersById.get(activeId).setIcon(createDivIcon(nextLoc, true));
        }
      }
    }

    function focusLocation(locationId, zoomLevel) {
      const marker = markersById.get(locationId);
      const loc = locationsById.get(locationId);
      if (!marker || !loc || !map) return;

      setActiveMarker(locationId);
      const targetZoom = Math.max(map.getZoom(), zoomLevel || 11);
      map.flyTo([loc.lat, loc.lng], targetZoom, {
        duration: 0.85,
        easeLinearity: 0.25
      });

      map.once('moveend', function () {
        marker.openPopup();
      });
    }

    function fitLocations(locations) {
      if (!map) return;
      if (!locations || locations.length === 0) {
        map.setView([-2.4, 113.8], 5);
        return;
      }
      if (locations.length === 1) {
        map.flyTo([locations[0].lat, locations[0].lng], 10, { duration: 0.7 });
        return;
      }
      const bounds = L.latLngBounds(
        locations.map(function (loc) {
          return [loc.lat, loc.lng];
        })
      );
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 10 });
    }

    function invalidateSize() {
      if (map) {
        setTimeout(function () {
          map.invalidateSize();
        }, 250);
      }
    }

    return {
      init: init,
      renderMarkers: renderMarkers,
      focusLocation: focusLocation,
      fitLocations: fitLocations,
      setActiveMarker: setActiveMarker,
      invalidateSize: invalidateSize
    };
  }

  return {
    createManager: createManager,
    formatTimestamp: formatTimestamp,
    escapeHtml: escapeHtml
  };
})();
