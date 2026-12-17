/**
 * UIManager — Pengelola Antarmuka Sidebar, Filter, Ringkasan & Modal Sumber
 * ---------------------------------------------------------------------------
 * Menangani pembaruan angka ringkasan (KPI), penyaringan daftar lokasi,
 * interaksi tombol fokus peta, serta dialog informasi sumber koordinat.
 */

window.ObservationApp = window.ObservationApp || {};

window.ObservationApp.UIManager = (function () {
  const MapUtils = window.ObservationApp.MapManager;

  function createManager(statusConfig, dataSources, callbacks) {
    const dom = {
      sidebar: document.getElementById('sidebar-panel'),
      btnToggleSidebar: document.getElementById('btn-toggle-sidebar'),
      btnFitAll: document.getElementById('btn-fit-all'),
      btnOpenSources: document.getElementById('btn-open-sources'),
      btnFooterSources: document.getElementById('btn-footer-sources'),
      kpiCards: document.querySelectorAll('#kpi-grid .kpi-card'),
      countTotal: document.getElementById('count-total'),
      countNormal: document.getElementById('count-normal'),
      countWaspada: document.getElementById('count-waspada'),
      countKritis: document.getElementById('count-kritis'),
      searchInput: document.getElementById('search-input'),
      statusChips: document.querySelectorAll('.filter-chips .chip'),
      regionSelect: document.getElementById('region-select'),
      btnResetFilters: document.getElementById('btn-reset-filters'),
      btnEmptyReset: document.getElementById('btn-empty-reset'),
      listResultCount: document.getElementById('list-result-count'),
      locationList: document.getElementById('location-list'),
      emptyState: document.getElementById('empty-state'),
      activeFocusBanner: document.getElementById('active-focus-banner'),
      focusBannerName: document.getElementById('focus-banner-name'),
      btnClearFocus: document.getElementById('btn-clear-focus'),
      sourcesModal: document.getElementById('sources-modal'),
      sourcesModalBody: document.getElementById('sources-modal-body'),
      btnCloseModal: document.getElementById('btn-close-modal'),
      btnModalOk: document.getElementById('btn-modal-ok')
    };

    function bindEvents() {
      if (dom.searchInput) {
        dom.searchInput.addEventListener('input', function (e) {
          callbacks.onSearchChange(e.target.value);
        });
      }

      dom.statusChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          callbacks.onStatusChange(chip.dataset.filterStatus || 'all');
        });
      });

      dom.kpiCards.forEach(function (card) {
        card.addEventListener('click', function () {
          callbacks.onStatusChange(card.dataset.statusFilter || 'all');
        });
      });

      if (dom.regionSelect) {
        dom.regionSelect.addEventListener('change', function (e) {
          callbacks.onRegionChange(e.target.value);
        });
      }

      if (dom.btnResetFilters) {
        dom.btnResetFilters.addEventListener('click', callbacks.onResetFilters);
      }

      if (dom.btnEmptyReset) {
        dom.btnEmptyReset.addEventListener('click', callbacks.onResetFilters);
      }

      if (dom.btnFitAll) {
        dom.btnFitAll.addEventListener('click', callbacks.onFitAll);
      }

      if (dom.btnToggleSidebar && dom.sidebar) {
        dom.btnToggleSidebar.addEventListener('click', function () {
          const willCollapse = !dom.sidebar.classList.contains('is-collapsed');
          setSidebarCollapsed(willCollapse);
        });
      }

      if (dom.btnClearFocus) {
        dom.btnClearFocus.addEventListener('click', function () {
          setActiveFocusBanner(null);
          callbacks.onClearSelection();
        });
      }

      [dom.btnOpenSources, dom.btnFooterSources].forEach(function (btn) {
        if (btn) {
          btn.addEventListener('click', openSourcesModal);
        }
      });

      [dom.btnCloseModal, dom.btnModalOk].forEach(function (btn) {
        if (btn) {
          btn.addEventListener('click', closeSourcesModal);
        }
      });

      if (dom.sourcesModal) {
        dom.sourcesModal.addEventListener('click', function (e) {
          if (e.target === dom.sourcesModal) {
            closeSourcesModal();
          }
        });
      }

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && dom.sourcesModal && !dom.sourcesModal.hidden) {
          closeSourcesModal();
        }
      });
    }

    function setSidebarCollapsed(collapsed) {
      if (!dom.sidebar || !dom.btnToggleSidebar) return;
      dom.sidebar.classList.toggle('is-collapsed', collapsed);
      dom.btnToggleSidebar.setAttribute('aria-expanded', String(!collapsed));
      dom.btnToggleSidebar.querySelector('span').textContent = collapsed ? 'Daftar Lokasi' : 'Lihat Peta';
    }

    function renderSummary(allLocations) {
      const counts = { total: allLocations.length, normal: 0, waspada: 0, kritis: 0 };
      allLocations.forEach(function (loc) {
        if (Object.prototype.hasOwnProperty.call(counts, loc.status)) {
          counts[loc.status] += 1;
        }
      });

      if (dom.countTotal) dom.countTotal.textContent = String(counts.total);
      if (dom.countNormal) dom.countNormal.textContent = String(counts.normal);
      if (dom.countWaspada) dom.countWaspada.textContent = String(counts.waspada);
      if (dom.countKritis) dom.countKritis.textContent = String(counts.kritis);
    }

    function syncFilterControls(state) {
      if (dom.searchInput && dom.searchInput.value !== state.search) {
        dom.searchInput.value = state.search;
      }

      if (dom.regionSelect && dom.regionSelect.value !== state.region) {
        dom.regionSelect.value = state.region;
      }

      dom.statusChips.forEach(function (chip) {
        chip.classList.toggle('active', chip.dataset.filterStatus === state.status);
      });

      dom.kpiCards.forEach(function (card) {
        card.classList.toggle('active', card.dataset.statusFilter === state.status);
      });

      const hasActiveFilters =
        state.search.trim() !== '' || state.status !== 'all' || state.region !== 'all';
      if (dom.btnResetFilters) {
        dom.btnResetFilters.hidden = !hasActiveFilters;
      }
    }

    function renderLocationList(filteredLocations, totalCount, selectedId) {
      if (!dom.locationList || !dom.emptyState) return;

      if (dom.listResultCount) {
        dom.listResultCount.textContent =
          'Menampilkan ' + filteredLocations.length + ' dari ' + totalCount + ' lokasi';
      }

      if (filteredLocations.length === 0) {
        dom.locationList.innerHTML = '';
        dom.emptyState.hidden = false;
        return;
      }

      dom.emptyState.hidden = true;

      const html = filteredLocations
        .map(function (loc) {
          const statusMeta = statusConfig[loc.status] || statusConfig.normal;
          const isSelected = loc.id === selectedId;

          return (
            '<li class="location-card status-' +
            MapUtils.escapeHtml(loc.status) +
            (isSelected ? ' is-selected' : '') +
            '" data-location-id="' +
            MapUtils.escapeHtml(loc.id) +
            '" tabindex="0">' +
            '<div class="card-top-row">' +
            '<span class="location-code">' +
            MapUtils.escapeHtml(loc.code) +
            '</span>' +
            '<span class="status-badge badge-' +
            MapUtils.escapeHtml(loc.status) +
            '">' +
            '<span class="status-dot dot-' +
            MapUtils.escapeHtml(loc.status) +
            '"></span>' +
            MapUtils.escapeHtml(statusMeta.shortLabel) +
            '</span>' +
            '</div>' +
            '<h3 class="card-title">' +
            MapUtils.escapeHtml(loc.name) +
            '</h3>' +
            '<div class="card-region">' +
            MapUtils.escapeHtml(loc.province) +
            ' &bull; ' +
            MapUtils.escapeHtml(loc.region) +
            '</div>' +
            '<p class="card-summary">' +
            MapUtils.escapeHtml(loc.summary) +
            '</p>' +
            '<div class="card-footer-row">' +
            '<span class="card-updated">' +
            MapUtils.escapeHtml(MapUtils.formatTimestamp(loc.lastUpdated)) +
            '</span>' +
            '<button type="button" class="btn-focus-location" data-focus-id="' +
            MapUtils.escapeHtml(loc.id) +
            '">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="12" cy="12" r="10"></circle>' +
            '<circle cx="12" cy="12" r="3"></circle>' +
            '</svg>' +
            '<span>Fokus</span>' +
            '</button>' +
            '</div>' +
            '</li>'
          );
        })
        .join('');

      dom.locationList.innerHTML = html;

      dom.locationList.querySelectorAll('.location-card').forEach(function (card) {
        const locId = card.dataset.locationId;
        card.addEventListener('click', function () {
          handleLocationFocusRequest(locId);
        });
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleLocationFocusRequest(locId);
          }
        });
      });

      dom.locationList.querySelectorAll('.btn-focus-location').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          handleLocationFocusRequest(btn.dataset.focusId);
        });
      });
    }

    function handleLocationFocusRequest(locationId) {
      callbacks.onFocusLocation(locationId);
      if (window.innerWidth <= 768) {
        setSidebarCollapsed(true);
      }
    }

    function highlightCard(locationId) {
      if (!dom.locationList) return;
      dom.locationList.querySelectorAll('.location-card').forEach(function (card) {
        const match = card.dataset.locationId === locationId;
        card.classList.toggle('is-selected', match);
        if (match) {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    function setActiveFocusBanner(location) {
      if (!dom.activeFocusBanner || !dom.focusBannerName) return;
      if (!location) {
        dom.activeFocusBanner.hidden = true;
        dom.focusBannerName.textContent = '—';
        return;
      }
      dom.focusBannerName.textContent = location.name;
      dom.activeFocusBanner.hidden = false;
    }

    function populateSourcesModal(allLocations) {
      if (!dom.sourcesModalBody) return;

      const referencesHtml = dataSources.references
        .map(function (ref) {
          return (
            '<li class="reference-item">' +
            '<strong>' +
            MapUtils.escapeHtml(ref.name) +
            '</strong>' +
            '<span>' +
            MapUtils.escapeHtml(ref.detail) +
            '</span>' +
            '</li>'
          );
        })
        .join('');

      const statusGuideHtml = Object.keys(statusConfig)
        .map(function (key) {
          const item = statusConfig[key];
          return (
            '<li class="reference-item">' +
            '<span class="status-badge badge-' +
            MapUtils.escapeHtml(item.key) +
            '" style="margin-bottom:4px">' +
            '<span class="status-dot dot-' +
            MapUtils.escapeHtml(item.key) +
            '"></span>' +
            MapUtils.escapeHtml(item.label) +
            '</span>' +
            '<span style="display:block; margin-top:4px">' +
            MapUtils.escapeHtml(item.description) +
            '</span>' +
            '</li>'
          );
        })
        .join('');

      const tableRowsHtml = allLocations
        .map(function (loc) {
          return (
            '<tr>' +
            '<td><strong>' +
            MapUtils.escapeHtml(loc.name) +
            '</strong><br><small style="color:#64748b">' +
            MapUtils.escapeHtml(loc.code) +
            ' &bull; ' +
            MapUtils.escapeHtml(loc.region) +
            '</small></td>' +
            '<td class="mono">' +
            MapUtils.escapeHtml(loc.lat.toFixed(4)) +
            ', ' +
            MapUtils.escapeHtml(loc.lng.toFixed(4)) +
            '<br><small style="color:#64748b">' +
            MapUtils.escapeHtml(loc.dms) +
            '</small></td>' +
            '<td>' +
            MapUtils.escapeHtml(loc.coordinateSource) +
            '</td>' +
            '</tr>'
          );
        })
        .join('');

      dom.sourcesModalBody.innerHTML =
        '<section>' +
        '<h3 class="modal-section-title">' +
        MapUtils.escapeHtml(dataSources.title) +
        '</h3>' +
        '<p class="modal-paragraph">' +
        MapUtils.escapeHtml(dataSources.summary) +
        '</p>' +
        '</section>' +
        '<section>' +
        '<h3 class="modal-section-title">Referensi Utama</h3>' +
        '<ul class="reference-list">' +
        referencesHtml +
        '</ul>' +
        '</section>' +
        '<section>' +
        '<h3 class="modal-section-title">Panduan Kategori Status</h3>' +
        '<ul class="reference-list">' +
        statusGuideHtml +
        '</ul>' +
        '</section>' +
        '<section>' +
        '<h3 class="modal-section-title">Daftar Koordinat &amp; Sumber Per Lokasi (' +
        allLocations.length +
        ' Titik)</h3>' +
        '<div class="coords-table-wrapper">' +
        '<table class="coords-table">' +
        '<thead><tr><th>Lokasi</th><th>Koordinat (Lat, Lng)</th><th>Sumber Referensi</th></tr></thead>' +
        '<tbody>' +
        tableRowsHtml +
        '</tbody>' +
        '</table>' +
        '</div>' +
        '</section>' +
        '<section>' +
        '<h3 class="modal-section-title">Pemeliharaan Data</h3>' +
        '<p class="modal-paragraph">' +
        MapUtils.escapeHtml(dataSources.editGuide) +
        '</p>' +
        '</section>';
    }

    function openSourcesModal() {
      if (dom.sourcesModal) {
        dom.sourcesModal.hidden = false;
      }
    }

    function closeSourcesModal() {
      if (dom.sourcesModal) {
        dom.sourcesModal.hidden = true;
      }
    }

    return {
      bindEvents: bindEvents,
      renderSummary: renderSummary,
      syncFilterControls: syncFilterControls,
      renderLocationList: renderLocationList,
      highlightCard: highlightCard,
      setActiveFocusBanner: setActiveFocusBanner,
      populateSourcesModal: populateSourcesModal,
      setSidebarCollapsed: setSidebarCollapsed
    };
  }

  return {
    createManager: createManager
  };
})();
