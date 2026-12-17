/**
 * Main Entry Point — Aplikasi Peta Lokasi Pengamatan
 * ---------------------------------------------------------------------------
 * Menghubungkan modul data (locations.js), pengelola peta (mapManager.js),
 * dan pengelola antarmuka (uiManager.js).
 */

(function () {
  const App = window.ObservationApp;
  const allLocations = App.OBSERVATION_LOCATIONS || [];
  const statusConfig = App.STATUS_CONFIG || {};
  const dataSources = App.DATA_SOURCES || {};

  const state = {
    search: '',
    status: 'all',
    region: 'all',
    selectedId: null
  };

  function getSortedFilteredLocations() {
    const query = state.search.trim().toLowerCase();

    return allLocations
      .filter(function (loc) {
        const matchStatus = state.status === 'all' || loc.status === state.status;
        const matchRegion = state.region === 'all' || loc.region === state.region;
        const matchSearch =
          !query ||
          loc.name.toLowerCase().includes(query) ||
          loc.code.toLowerCase().includes(query) ||
          loc.province.toLowerCase().includes(query) ||
          loc.region.toLowerCase().includes(query) ||
          loc.summary.toLowerCase().includes(query);

        return matchStatus && matchRegion && matchSearch;
      })
      .sort(function (a, b) {
        const prioA = (statusConfig[a.status] && statusConfig[a.status].priority) || 99;
        const prioB = (statusConfig[b.status] && statusConfig[b.status].priority) || 99;
        if (prioA !== prioB) return prioA - prioB;
        return a.name.localeCompare(b.name, 'id');
      });
  }

  function findLocationById(id) {
    return allLocations.find(function (loc) {
      return loc.id === id;
    }) || null;
  }

  const mapManager = App.MapManager.createManager('map', statusConfig, {
    onMarkerSelect: function (locationId) {
      state.selectedId = locationId;
      uiManager.highlightCard(locationId);
      uiManager.setActiveFocusBanner(findLocationById(locationId));
    }
  });

  const uiManager = App.UIManager.createManager(statusConfig, dataSources, {
    onSearchChange: function (value) {
      state.search = value;
      refreshView(true);
    },
    onStatusChange: function (statusValue) {
      state.status = statusValue;
      refreshView(true);
    },
    onRegionChange: function (regionValue) {
      state.region = regionValue;
      refreshView(true);
    },
    onResetFilters: function () {
      state.search = '';
      state.status = 'all';
      state.region = 'all';
      state.selectedId = null;
      refreshView(true);
    },
    onFocusLocation: function (locationId) {
      const target = findLocationById(locationId);
      if (!target) return;
      state.selectedId = locationId;
      uiManager.highlightCard(locationId);
      uiManager.setActiveFocusBanner(target);
      mapManager.focusLocation(locationId, 11);
    },
    onFitAll: function () {
      const filtered = getSortedFilteredLocations();
      mapManager.fitLocations(filtered);
    },
    onClearSelection: function () {
      state.selectedId = null;
      mapManager.setActiveMarker(null);
      uiManager.highlightCard(null);
      uiManager.setActiveFocusBanner(null);
    }
  });

  function refreshView(shouldFitBounds) {
    const filtered = getSortedFilteredLocations();

    if (
      state.selectedId &&
      !filtered.some(function (loc) {
        return loc.id === state.selectedId;
      })
    ) {
      state.selectedId = null;
      mapManager.setActiveMarker(null);
      uiManager.setActiveFocusBanner(null);
    }

    uiManager.syncFilterControls(state);
    uiManager.renderLocationList(filtered, allLocations.length, state.selectedId);
    mapManager.renderMarkers(filtered);

    if (shouldFitBounds) {
      mapManager.fitLocations(filtered);
    }
  }

  function bootstrap() {
    mapManager.init();
    uiManager.bindEvents();
    uiManager.renderSummary(allLocations);
    uiManager.populateSourcesModal(allLocations);
    refreshView(true);

    window.addEventListener('resize', function () {
      mapManager.invalidateSize();
    });
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
