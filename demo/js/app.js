// Tuklas Pinas — Interactive Static Demo SPA

import { PROVINCES_81, CITY_PRESETS } from './provinces.js';
import { store } from './store.js';
import { PhilippinesMapController, distanceKm } from './map.js';

const mapController = new PhilippinesMapController();

const ui = {
    view: 'discover', // discover | itineraries | posts | todo | profile
    mobileMenuOpen: false,
    userLocation: { label: 'Metro Manila (Preset)', lat: 14.5995, lng: 120.9842, isPreset: 'Metro Manila' },
    geoStatus: '',

    // Atlas filters
    atlasFilter: 'all', // all | Luzon | Visayas | Mindanao | visited | unvisited
    atlasQuery: '',

    // Itinerary filters
    itQuery: '',
    itIsland: 'all',
    itMaxBudget: 'all',

    // Post filters
    postQuery: '',
    postProvince: 'all',
    postAuthor: 'all',

    // Profile sub-tab
    profileTab: 'posts', // posts | itineraries | stamps | admin

    // Active modal
    modal: null, // { type: 'itinerary' | 'createItinerary' | 'post' | 'editPost' | 'auth' | 'editProfile', id?: string }
    replyOpenFor: null,
    authMode: 'login', // login | register
    authError: '',

    // Toast
    toast: '',
    toastTimer: null
};

const appEl = document.getElementById('app');

function esc(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatPHP(amount) {
    return '₱' + Number(amount || 0).toLocaleString('en-PH');
}

function getInitials(user) {
    if (!user) return '?';
    return ((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase() || 'TP';
}

function showToast(message) {
    ui.toast = message;
    clearTimeout(ui.toastTimer);
    renderToast();
    ui.toastTimer = setTimeout(() => {
        ui.toast = '';
        renderToast();
    }, 3200);
}

function renderToast() {
    const existing = document.getElementById('tp-toast');
    if (existing) existing.remove();
    if (!ui.toast) return;
    const div = document.createElement('div');
    div.id = 'tp-toast';
    div.className = 'toast';
    div.setAttribute('role', 'status');
    div.textContent = ui.toast;
    document.body.appendChild(div);
}

function getProvinceById(id) {
    return PROVINCES_81.find((p) => p.id === id);
}

function getProvinceStats(visitedIds) {
    const set = new Set(visitedIds);
    const counts = {
        total: set.size,
        Luzon: { visited: 0, total: 0 },
        Visayas: { visited: 0, total: 0 },
        Mindanao: { visited: 0, total: 0 }
    };
    PROVINCES_81.forEach((p) => {
        counts[p.island].total += 1;
        if (set.has(p.id)) counts[p.island].visited += 1;
    });
    return counts;
}

function getNearbyDestinations() {
    const visitedSet = new Set(store.getVisitedProvinces());
    const itineraryByProv = new Map();
    store.state.itineraries.forEach((it) => {
        if (!itineraryByProv.has(it.provinceId)) itineraryByProv.set(it.provinceId, it);
    });

    return PROVINCES_81
        .map((p) => ({
            ...p,
            distance: distanceKm(ui.userLocation.lat, ui.userLocation.lng, p.lat, p.lng),
            visited: visitedSet.has(p.id),
            itinerary: itineraryByProv.get(p.id) || null
        }))
        .sort((a, b) => {
            // Prioritize nearby destinations that have itineraries within top results, sorted by distance
            return a.distance - b.distance;
        });
}

function requestLiveGeolocation() {
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported in this browser — using preset city instead.');
        return;
    }
    ui.geoStatus = 'Locating...';
    render();
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            ui.userLocation = {
                label: `Live GPS (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                isPreset: null
            };
            ui.geoStatus = '';
            showToast('Updated nearby destinations using your live GPS coordinates.');
            render();
        },
        () => {
            ui.geoStatus = '';
            showToast('Location permission unavailable — pick a Philippine city preset to simulate GPS.');
            render();
        },
        { timeout: 6000 }
    );
}

/* ==================== RENDERING ==================== */

function renderHeader() {
    const user = store.getCurrentUser();
    const visited = store.getVisitedProvinces();
    const pendingTodos = store.getTodos().filter((t) => !t.completed).length;

    return `
        <div class="demo-strip">
            <div class="demo-strip-inner">
                <div class="demo-strip-left">
                    <span class="demo-tag">Static Demo</span>
                    <span>Client-side preview of <strong>Tuklas Pinas</strong> — demo accounts, Project 81 stamps, posts &amp; itineraries are saved in your browser only.</span>
                </div>
                <div class="demo-strip-actions">
                    <button type="button" class="demo-strip-link" id="btn-reset-demo">Reset Demo Data</button>
                    <a class="demo-strip-link" href="https://github.com/melvingerardo04/TuklasPinas" target="_blank" rel="noopener">GitHub Repo &nearr;</a>
                </div>
            </div>
        </div>
        <header class="site-header">
            <div class="container nav-bar">
                <button type="button" class="brand-btn" data-nav="discover" aria-label="Tuklas Pinas Home">
                    <img src="./img/titleonly.png" alt="Tuklas Pinas" class="brand-wordmark">
                </button>

                <nav class="nav-links ${ui.mobileMenuOpen ? 'open' : ''}" aria-label="Primary Navigation">
                    <button type="button" id="nav-discover" class="nav-link ${ui.view === 'discover' ? 'active' : ''}" data-nav="discover">
                        Discover Map <span class="nav-badge">${visited.length}/81</span>
                    </button>
                    <button type="button" id="nav-itineraries" class="nav-link ${ui.view === 'itineraries' ? 'active' : ''}" data-nav="itineraries">
                        Itineraries <span class="nav-badge">${store.state.itineraries.length}</span>
                    </button>
                    <button type="button" id="nav-posts" class="nav-link ${ui.view === 'posts' ? 'active' : ''}" data-nav="posts">
                        Posts <span class="nav-badge">${store.state.posts.length}</span>
                    </button>
                    <button type="button" id="nav-todo" class="nav-link ${ui.view === 'todo' ? 'active' : ''}" data-nav="todo">
                        To-Do List ${pendingTodos > 0 ? `<span class="nav-badge">${pendingTodos}</span>` : ''}
                    </button>
                    <button type="button" id="nav-profile" class="nav-link ${ui.view === 'profile' ? 'active' : ''}" data-nav="profile">
                        Profile
                    </button>
                </nav>

                <div class="nav-user">
                    ${user ? `
                        <button type="button" id="btn-user-pill" class="user-pill" data-nav="profile">
                            ${user.avatar
                                ? `<img src="${esc(user.avatar)}" alt="${esc(user.firstName)}" class="user-avatar-sm">`
                                : `<span class="user-avatar-sm">${esc(getInitials(user))}</span>`
                            }
                            <span>${esc(user.firstName)}</span>
                        </button>
                    ` : `
                        <button type="button" id="btn-open-auth" class="btn btn-primary btn-sm" data-open-auth="login">Sign In</button>
                    `}
                    <button type="button" class="mobile-menu-btn" id="btn-mobile-menu" aria-label="Toggle Menu">&#9776;</button>
                </div>
            </div>
        </header>
    `;
}

function renderDiscoverView() {
    const visited = store.getVisitedProvinces();
    const stats = getProvinceStats(visited);
    const pct = Math.round((stats.total / 81) * 100);
    const nearbyAll = getNearbyDestinations();
    const nearbyFeatured = nearbyAll.filter((p) => p.itinerary).slice(0, 4);
    const nearbyUnvisited = nearbyAll.filter((p) => !p.visited).slice(0, 4);

    // Filter 81 provinces atlas
    const q = ui.atlasQuery.trim().toLowerCase();
    const visitedSet = new Set(visited);
    const filteredProvinces = PROVINCES_81.filter((p) => {
        if (ui.atlasFilter === 'visited' && !visitedSet.has(p.id)) return false;
        if (ui.atlasFilter === 'unvisited' && visitedSet.has(p.id)) return false;
        if (['Luzon', 'Visayas', 'Mindanao'].includes(ui.atlasFilter) && p.island !== ui.atlasFilter) return false;
        if (q && !`${p.name} ${p.region} ${p.highlight}`.toLowerCase().includes(q)) return false;
        return true;
    });

    return `
        <section class="hero-section">
            <div class="container">
                <div class="hero-grid">
                    <div>
                        <img src="./img/Final.png" alt="Tuklas Pinas Baybayin Logo" class="hero-brand-mark">
                        <h1 class="hero-title">Discover all 81 provinces of the Philippines with smart local itineraries.</h1>
                        <p class="hero-subtitle">
                            Tuklas Pinas pairs geolocation-aware recommendations with community-built Philippine travel routes, stories, and a personal Project 81 checklist.
                        </p>
                        <div class="hero-actions">
                            <a href="#map-section" class="btn btn-primary" id="cta-explore-map">Explore 81-Province Map</a>
                            <button type="button" class="btn btn-secondary" data-nav="itineraries" id="cta-browse-itineraries">Browse Itineraries</button>
                            <button type="button" class="btn btn-ghost" data-open-modal="createItinerary">+ Create Itinerary</button>
                        </div>
                        <div class="hero-metrics">
                            <div>
                                <div class="metric-value mono">${stats.total} / 81</div>
                                <div class="metric-label">Provinces Visited</div>
                            </div>
                            <div>
                                <div class="metric-value mono">${store.state.itineraries.length}</div>
                                <div class="metric-label">Curated Itineraries</div>
                            </div>
                            <div>
                                <div class="metric-value mono">${store.state.posts.length}</div>
                                <div class="metric-label">Travel Stories</div>
                            </div>
                        </div>
                    </div>

                    <div class="hero-visual">
                        <div class="hero-photo-frame">
                            <img src="./img/el-nido.jpg" alt="El Nido Palawan limestone cliffs and emerald lagoon">
                            <div class="hero-photo-caption">
                                <div>
                                    <strong>Featured Route &middot; El Nido, Palawan</strong>
                                    <span>4 Days, 3 Nights &middot; Est. ₱14,500</span>
                                </div>
                                <button type="button" class="btn btn-primary btn-sm" data-view-itinerary="it-1">View Route</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="hero-pillars">
                    <article class="pillar-card">
                        <div class="pillar-kicker">01 &middot; Dream</div>
                        <h3>Track Your Project 81</h3>
                        <p>Stamp every province you visit across Luzon, Visayas, and Mindanao and visualize your national progress in real time.</p>
                    </article>
                    <article class="pillar-card">
                        <div class="pillar-kicker">02 &middot; Explore</div>
                        <h3>Geolocation Guide</h3>
                        <p>Use live GPS or simulate any Philippine hub city to discover the closest unvisited provinces and ready-to-follow itineraries.</p>
                    </article>
                    <article class="pillar-card">
                        <div class="pillar-kicker">03 &middot; Discover</div>
                        <h3>Community Timelines</h3>
                        <p>Browse day-by-day budgets in PHP, read community tips, manage your travel checklist, and publish your own routes.</p>
                    </article>
                </div>
            </div>
        </section>

        <section class="section" id="map-section">
            <div class="container">
                <div class="section-header">
                    <div>
                        <h2 class="section-title">Interactive Philippines Geolocation Map</h2>
                        <p class="section-subtitle">Click any of the 81 province pins to inspect highlights, mark it visited, or open matching itineraries.</p>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" id="btn-use-gps">
                        ${ui.geoStatus || 'Use My Live GPS'}
                    </button>
                </div>

                <div class="map-workbench">
                    <div class="surface-card">
                        <div class="map-toolbar">
                            <div class="preset-group">
                                <span class="preset-label">Simulate Location:</span>
                                ${CITY_PRESETS.map((city) => `
                                    <button type="button" class="preset-chip ${ui.userLocation.isPreset === city.name ? 'active' : ''}" data-city-preset="${esc(city.name)}">
                                        ${esc(city.name)}
                                    </button>
                                `).join('')}
                            </div>
                            <span class="mono" style="font-size:12px;color:var(--ink-muted);">${esc(ui.userLocation.label)}</span>
                        </div>
                        <div id="ph-map" aria-label="Interactive Map of 81 Philippine Provinces"></div>
                        <div class="map-legend">
                            <div class="legend-items">
                                <span class="legend-item"><span class="legend-dot dot-visited"></span> Visited (${stats.total})</span>
                                <span class="legend-item"><span class="legend-dot dot-featured"></span> Has Itinerary</span>
                                <span class="legend-item"><span class="legend-dot dot-unvisited"></span> Unvisited</span>
                                <span class="legend-item"><span class="legend-dot dot-user"></span> Current Location</span>
                            </div>
                            <span>Click a pin to toggle Project 81 status</span>
                        </div>
                    </div>

                    <div class="geo-panel">
                        <div class="surface-card panel-body">
                            <div class="progress-header">
                                <div>
                                    <strong style="font-family:var(--font-display);font-size:16px;">Project 81 Progress</strong>
                                    <div style="font-size:12.5px;color:var(--ink-muted);">${pct}% of the Philippines explored</div>
                                </div>
                                <span class="progress-count">${stats.total}/81</span>
                            </div>
                            <div class="progress-bar-track">
                                <div class="progress-bar-fill" style="width:${pct}%"></div>
                            </div>
                            <div class="island-stats">
                                <div class="island-stat">
                                    <strong>${stats.Luzon.visited}/${stats.Luzon.total}</strong>
                                    <span>Luzon</span>
                                </div>
                                <div class="island-stat">
                                    <strong>${stats.Visayas.visited}/${stats.Visayas.total}</strong>
                                    <span>Visayas</span>
                                </div>
                                <div class="island-stat">
                                    <strong>${stats.Mindanao.visited}/${stats.Mindanao.total}</strong>
                                    <span>Mindanao</span>
                                </div>
                            </div>
                        </div>

                        <div class="surface-card panel-body">
                            <strong style="font-family:var(--font-display);font-size:15.5px;display:block;">Nearest Curated Itineraries</strong>
                            <span style="font-size:12.5px;color:var(--ink-muted);">Ranked by distance from ${esc(ui.userLocation.label)}</span>
                            <div class="nearby-list">
                                ${nearbyFeatured.map((p) => `
                                    <div class="nearby-item">
                                        <div class="nearby-info">
                                            <strong>${esc(p.name)}</strong>
                                            <div class="nearby-meta">${esc(p.itinerary.days)}D/${esc(p.itinerary.nights)}N &middot; ${formatPHP(p.itinerary.budget)}</div>
                                        </div>
                                        <div style="display:flex;align-items:center;gap:8px;">
                                            <span class="distance-pill">${p.distance} km</span>
                                            <button type="button" class="btn btn-secondary btn-xs" data-view-itinerary="${esc(p.itinerary.id)}">Open</button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <div class="surface-card panel-body">
                            <strong style="font-family:var(--font-display);font-size:15.5px;display:block;">Closest Unvisited Provinces</strong>
                            <span style="font-size:12.5px;color:var(--ink-muted);">Next easiest stamps for your Project 81</span>
                            <div class="nearby-list">
                                ${nearbyUnvisited.map((p) => `
                                    <div class="nearby-item">
                                        <div class="nearby-info">
                                            <strong>${esc(p.name)}</strong>
                                            <div class="nearby-meta">${esc(p.region)} &middot; ${esc(p.island)}</div>
                                        </div>
                                        <div style="display:flex;align-items:center;gap:8px;">
                                            <span class="distance-pill">${p.distance} km</span>
                                            <button type="button" class="btn btn-ghost btn-xs" data-toggle-visit="${esc(p.id)}">+ Stamp</button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="section">
            <div class="container">
                <div class="section-header">
                    <div>
                        <h2 class="section-title">Project 81 Province Checklist</h2>
                        <p class="section-subtitle">Click any province card to locate it on the map or toggle its visited stamp.</p>
                    </div>
                </div>

                <div class="atlas-controls">
                    <div class="filter-tabs">
                        ${[
                            ['all', 'All (81)'],
                            ['Luzon', 'Luzon (38)'],
                            ['Visayas', 'Visayas (16)'],
                            ['Mindanao', 'Mindanao (27)'],
                            ['visited', `Visited (${stats.total})`],
                            ['unvisited', `Remaining (${81 - stats.total})`]
                        ].map(([key, label]) => `
                            <button type="button" class="filter-tab ${ui.atlasFilter === key ? 'active' : ''}" data-atlas-filter="${key}">${label}</button>
                        `).join('')}
                    </div>
                    <div style="min-width:230px;flex:0 1 280px;">
                        <input type="search" id="atlas-search" class="input" placeholder="Filter provinces or regions..." value="${esc(ui.atlasQuery)}">
                    </div>
                </div>

                <div class="atlas-grid">
                    ${filteredProvinces.map((p) => {
                        const isVisited = visitedSet.has(p.id);
                        return `
                            <div class="province-tile ${isVisited ? 'visited' : ''}" data-focus-province="${esc(p.id)}">
                                <div style="cursor:pointer;flex:1;">
                                    <span class="province-name">${esc(p.name)}</span>
                                    <span class="province-region">${esc(p.island)} &middot; ${esc(p.region)}</span>
                                </div>
                                <button type="button" class="check-toggle" data-toggle-visit="${esc(p.id)}" title="${isVisited ? 'Unmark visited' : 'Mark visited'}" aria-label="Toggle ${esc(p.name)} visited">
                                    &#10003;
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </section>
    `;
}

function renderItinerariesView() {
    const q = ui.itQuery.trim().toLowerCase();
    const list = store.state.itineraries.filter((it) => {
        if (ui.itIsland !== 'all' && it.island !== ui.itIsland) return false;
        if (ui.itMaxBudget !== 'all' && Number(it.budget) > Number(ui.itMaxBudget)) return false;
        if (q) {
            const hay = `${it.title} ${it.provinceName} ${it.summary} ${(it.places || []).join(' ')}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    return `
        <section class="section">
            <div class="container">
                <div class="section-header">
                    <div>
                        <h1 class="section-title">Philippine Travel Itineraries</h1>
                        <p class="section-subtitle">Day-by-day routes with real places, schedules, and PHP budget estimates.</p>
                    </div>
                    <button type="button" id="btn-create-itinerary" class="btn btn-primary" data-open-modal="createItinerary">+ Create Itinerary</button>
                </div>

                <div class="toolbar-card">
                    <div class="toolbar-search">
                        <input type="search" id="it-search" class="input" placeholder="Search province, landmark, or itinerary title..." value="${esc(ui.itQuery)}">
                    </div>
                    <div class="toolbar-select">
                        <select id="it-island" class="select" aria-label="Filter by Island Group">
                            <option value="all" ${ui.itIsland === 'all' ? 'selected' : ''}>All Islands</option>
                            <option value="Luzon" ${ui.itIsland === 'Luzon' ? 'selected' : ''}>Luzon</option>
                            <option value="Visayas" ${ui.itIsland === 'Visayas' ? 'selected' : ''}>Visayas</option>
                            <option value="Mindanao" ${ui.itIsland === 'Mindanao' ? 'selected' : ''}>Mindanao</option>
                        </select>
                    </div>
                    <div class="toolbar-select">
                        <select id="it-budget" class="select" aria-label="Filter by Budget">
                            <option value="all" ${ui.itMaxBudget === 'all' ? 'selected' : ''}>Any Budget</option>
                            <option value="8000" ${ui.itMaxBudget === '8000' ? 'selected' : ''}>Under ₱8,000</option>
                            <option value="12000" ${ui.itMaxBudget === '12000' ? 'selected' : ''}>Under ₱12,000</option>
                            <option value="20000" ${ui.itMaxBudget === '20000' ? 'selected' : ''}>Under ₱20,000</option>
                        </select>
                    </div>
                </div>

                ${list.length === 0 ? `
                    <div class="empty-state">
                        <p>No itineraries match your current filter. Try clearing your search or create a new itinerary for that province.</p>
                        <button type="button" class="btn btn-primary btn-sm" data-open-modal="createItinerary">+ Build New Itinerary</button>
                    </div>
                ` : `
                    <div class="cards-grid">
                        ${list.map((it) => {
                            const author = store.getUserById(it.userId);
                            const prov = getProvinceById(it.provinceId);
                            const dist = prov ? distanceKm(ui.userLocation.lat, ui.userLocation.lng, prov.lat, prov.lng) : null;
                            return `
                                <article class="travel-card">
                                    <div class="card-media">
                                        <img src="${esc(it.coverImage || './img/2.jpg')}" alt="${esc(it.title)}">
                                        <span class="card-tag">${esc(it.provinceName)} &middot; ${esc(it.island)}</span>
                                        <span class="card-budget-tag">${formatPHP(it.budget)}</span>
                                    </div>
                                    <div class="card-body">
                                        <div class="card-meta-row">
                                            <span>${it.days} Days &middot; ${it.nights} Nights</span>
                                            ${dist !== null ? `<span class="mono">${dist} km away</span>` : ''}
                                        </div>
                                        <h3 class="card-title">${esc(it.title)}</h3>
                                        <p class="card-excerpt">${esc(it.summary)}</p>
                                        <div class="places-chips">
                                            ${(it.places || []).slice(0, 4).map((pl) => `<span class="place-chip">${esc(pl)}</span>`).join('')}
                                        </div>
                                        <div class="card-footer">
                                            <span style="font-size:12.5px;color:var(--ink-muted);">By <strong>${esc(author.firstName)} ${esc(author.lastName)}</strong></span>
                                            <button type="button" class="btn btn-primary btn-sm" data-view-itinerary="${esc(it.id)}">View Timeline</button>
                                        </div>
                                    </div>
                                </article>
                            `;
                        }).join('')}
                    </div>
                `}
            </div>
        </section>
    `;
}

function renderPostsView() {
    const user = store.getCurrentUser();
    const q = ui.postQuery.trim().toLowerCase();
    const usedProvinces = [...new Set(store.state.posts.map((p) => p.provinceName))].sort();

    const filtered = store.state.posts.filter((p) => {
        if (ui.postProvince !== 'all' && p.provinceName !== ui.postProvince) return false;
        if (ui.postAuthor !== 'all' && p.userId !== ui.postAuthor) return false;
        if (q && !`${p.title} ${p.provinceName} ${p.body}`.toLowerCase().includes(q)) return false;
        return true;
    });

    return `
        <section class="section">
            <div class="container">
                <div class="section-header">
                    <div>
                        <h1 class="section-title">Community Travel Posts</h1>
                        <p class="section-subtitle">Field notes, destination tips, likes, and threaded discussions from Project 81 travelers.</p>
                    </div>
                    <button type="button" id="btn-create-post" class="btn btn-primary" data-open-modal="editPost">+ Write Travel Post</button>
                </div>

                <div class="toolbar-card">
                    <div class="toolbar-search">
                        <input type="search" id="post-search" class="input" placeholder="Search by title, province, or travel tip..." value="${esc(ui.postQuery)}">
                    </div>
                    <div class="toolbar-select">
                        <select id="post-province" class="select" aria-label="Filter by Province">
                            <option value="all" ${ui.postProvince === 'all' ? 'selected' : ''}>All Provinces</option>
                            ${usedProvinces.map((name) => `<option value="${esc(name)}" ${ui.postProvince === name ? 'selected' : ''}>${esc(name)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="toolbar-select">
                        <select id="post-author" class="select" aria-label="Filter by Traveler">
                            <option value="all" ${ui.postAuthor === 'all' ? 'selected' : ''}>All Travelers</option>
                            ${store.state.users.map((u) => `<option value="${esc(u.id)}" ${ui.postAuthor === u.id ? 'selected' : ''}>${esc(u.firstName)} ${esc(u.lastName)}</option>`).join('')}
                        </select>
                    </div>
                </div>

                ${filtered.length === 0 ? `
                    <div class="empty-state">
                        <p>No travel posts match your filters.</p>
                    </div>
                ` : `
                    <div class="cards-grid">
                        ${filtered.map((post) => {
                            const author = store.getUserById(post.userId);
                            const liked = user && post.likes.includes(user.id);
                            const disliked = user && post.dislikes.includes(user.id);
                            const totalComments = post.comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);
                            const canEdit = user && (user.id === post.userId || user.role === 'admin');

                            return `
                                <article class="travel-card">
                                    <div class="card-media">
                                        <img src="${esc(post.coverImage || './img/2.jpg')}" alt="${esc(post.title)}">
                                        <span class="card-tag">${esc(post.provinceName)}</span>
                                    </div>
                                    <div class="card-body">
                                        <div class="card-meta-row">
                                            <span>By <strong>${esc(author.firstName)} ${esc(author.lastName)}</strong></span>
                                            <span class="mono">${esc(post.createdAt)}</span>
                                        </div>
                                        <h3 class="card-title">${esc(post.title)}</h3>
                                        <p class="card-excerpt">${esc(post.body)}</p>
                                        <div class="card-footer">
                                            <div class="reactions">
                                                <button type="button" class="reaction-btn ${liked ? 'active-like' : ''}" data-react-like="${esc(post.id)}">
                                                    &#128077; ${post.likes.length}
                                                </button>
                                                <button type="button" class="reaction-btn ${disliked ? 'active-dislike' : ''}" data-react-dislike="${esc(post.id)}">
                                                    &#128078; ${post.dislikes.length}
                                                </button>
                                                <button type="button" class="reaction-btn" data-view-post="${esc(post.id)}">
                                                    &#128172; ${totalComments}
                                                </button>
                                            </div>
                                            <div style="display:flex;gap:6px;">
                                                ${canEdit ? `<button type="button" class="btn btn-ghost btn-xs" data-edit-post="${esc(post.id)}">Edit</button>` : ''}
                                                <button type="button" class="btn btn-secondary btn-xs" data-view-post="${esc(post.id)}">Read</button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            `;
                        }).join('')}
                    </div>
                `}
            </div>
        </section>
    `;
}

function renderTodoView() {
    const user = store.getCurrentUser();
    if (!user) {
        return `
            <section class="section">
                <div class="container">
                    <div class="empty-state">
                        <h2>Sign in to manage your Travel To-Do List</h2>
                        <p>Your packing list and trip prep tasks are saved locally per demo traveler account.</p>
                        <button type="button" class="btn btn-primary" data-open-auth="login">Sign In / Switch Demo Account</button>
                    </div>
                </div>
            </section>
        `;
    }

    const todos = store.getTodos();
    const waitList = todos.filter((t) => !t.completed);
    const completeList = todos.filter((t) => t.completed);

    return `
        <section class="section">
            <div class="container">
                <div class="section-header">
                    <div>
                        <h1 class="section-title">Travel To-Do List</h1>
                        <p class="section-subtitle">Plan bookings, packing essentials, and province milestones before your next departure.</p>
                    </div>
                </div>

                <div class="surface-card panel-body" style="margin-bottom:24px;">
                    <form id="todo-add-form" class="todo-form">
                        <input type="text" id="todo-input" class="input" placeholder="Add a trip task (e.g., Book Siargao ferry or pack waterproof bag)..." required>
                        <select id="todo-province" class="select" style="max-width:210px;" aria-label="Related Province">
                            <option value="General">General Prep</option>
                            ${PROVINCES_81.map((p) => `<option value="${esc(p.name)}">${esc(p.name)}</option>`).join('')}
                        </select>
                        <button type="submit" id="btn-add-todo" class="btn btn-primary">Add Task</button>
                    </form>
                </div>

                <div class="todo-layout">
                    <div class="surface-card panel-body">
                        <h3 style="margin:0 0 14px;font-family:var(--font-display);">Active Checklist (${waitList.length})</h3>
                        ${waitList.length === 0 ? `<p style="color:var(--ink-muted);">All caught up! Add your next travel prep task above.</p>` : `
                            <ul class="todo-list">
                                ${waitList.map((t) => `
                                    <li class="todo-item">
                                        <div>
                                            <span style="display:block;font-weight:500;">${esc(t.task)}</span>
                                            <small style="color:var(--ink-muted);">${esc(t.province || 'General')}</small>
                                        </div>
                                        <button type="button" class="btn btn-emerald btn-xs" data-todo-toggle="${esc(t.id)}">Done</button>
                                    </li>
                                `).join('')}
                            </ul>
                        `}
                    </div>

                    <div class="surface-card panel-body">
                        <h3 style="margin:0 0 14px;font-family:var(--font-display);">Completed (${completeList.length})</h3>
                        ${completeList.length === 0 ? `<p style="color:var(--ink-muted);">No completed tasks yet.</p>` : `
                            <ul class="todo-list">
                                ${completeList.map((t) => `
                                    <li class="todo-item completed">
                                        <div>
                                            <span style="display:block;">${esc(t.task)}</span>
                                            <small style="color:var(--ink-muted);">${esc(t.province || 'General')}</small>
                                        </div>
                                        <div style="display:flex;gap:6px;">
                                            <button type="button" class="btn btn-secondary btn-xs" data-todo-toggle="${esc(t.id)}">Undo</button>
                                            <button type="button" class="btn btn-danger btn-xs" data-todo-delete="${esc(t.id)}">Delete</button>
                                        </div>
                                    </li>
                                `).join('')}
                            </ul>
                        `}
                    </div>
                </div>
            </div>
        </section>
    `;
}

function renderProfileView() {
    const user = store.getCurrentUser();
    if (!user) {
        return `
            <section class="section">
                <div class="container">
                    <div class="empty-state">
                        <h2>No Demo Account Signed In</h2>
                        <p>Sign in with an existing demo traveler or register a local demo account in your browser.</p>
                        <button type="button" class="btn btn-primary" data-open-auth="login">Sign In / Register</button>
                    </div>
                </div>
            </section>
        `;
    }

    const visited = store.getVisitedProvinces(user.id);
    const myPosts = store.state.posts.filter((p) => p.userId === user.id);
    const myItineraries = store.state.itineraries.filter((it) => it.userId === user.id);

    return `
        <section class="section">
            <div class="container">
                <div class="surface-card profile-banner" style="margin-bottom:24px;">
                    <div class="profile-identity">
                        ${user.avatar
                            ? `<img src="${esc(user.avatar)}" alt="${esc(user.firstName)}" class="profile-avatar-lg">`
                            : `<div class="profile-avatar-lg">${esc(getInitials(user))}</div>`
                        }
                        <div>
                            <h1 style="margin:0 0 4px;font-family:var(--font-display);font-size:24px;">${esc(user.firstName)} ${esc(user.lastName)}</h1>
                            <div style="font-size:13.5px;color:var(--ocean-700);font-weight:600;margin-bottom:4px;">${esc(user.userType)} &middot; <span class="mono">${visited.length}/81 Provinces</span></div>
                            <p style="margin:0;color:var(--ink-secondary);max-width:520px;font-size:14px;">${esc(user.bio)}</p>
                        </div>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">
                        <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                            Change Photo
                            <input type="file" id="avatar-upload" accept="image/*" style="display:none;">
                        </label>
                        <button type="button" class="btn btn-secondary btn-sm" data-open-modal="editProfile">Edit Profile</button>
                        <button type="button" class="btn btn-secondary btn-sm" data-open-auth="login">Switch Account</button>
                        <button type="button" class="btn btn-danger btn-sm" id="btn-logout">Sign Out</button>
                    </div>
                </div>

                <div class="filter-tabs" style="margin-bottom:20px;">
                    <button type="button" class="filter-tab ${ui.profileTab === 'posts' ? 'active' : ''}" data-profile-tab="posts">My Posts (${myPosts.length})</button>
                    <button type="button" class="filter-tab ${ui.profileTab === 'itineraries' ? 'active' : ''}" data-profile-tab="itineraries">My Itineraries (${myItineraries.length})</button>
                    <button type="button" class="filter-tab ${ui.profileTab === 'stamps' ? 'active' : ''}" data-profile-tab="stamps">Project 81 Stamps (${visited.length})</button>
                    <button type="button" class="filter-tab ${ui.profileTab === 'admin' ? 'active' : ''}" data-profile-tab="admin">Admin Panel</button>
                </div>

                ${ui.profileTab === 'posts' ? `
                    ${myPosts.length === 0 ? `<div class="empty-state"><p>You haven’t published any travel posts yet.</p><button type="button" class="btn btn-primary btn-sm" data-open-modal="editPost">+ Write Your First Post</button></div>` : `
                        <div class="cards-grid">
                            ${myPosts.map((p) => `
                                <article class="travel-card">
                                    <div class="card-media">
                                        <img src="${esc(p.coverImage)}" alt="${esc(p.title)}">
                                        <span class="card-tag">${esc(p.provinceName)}</span>
                                    </div>
                                    <div class="card-body">
                                        <h3 class="card-title">${esc(p.title)}</h3>
                                        <p class="card-excerpt">${esc(p.body)}</p>
                                        <div class="card-footer">
                                            <span class="mono" style="font-size:12px;color:var(--ink-muted);">&#128077; ${p.likes.length} &middot; &#128172; ${p.comments.length}</span>
                                            <div style="display:flex;gap:6px;">
                                                <button type="button" class="btn btn-secondary btn-xs" data-edit-post="${esc(p.id)}">Edit</button>
                                                <button type="button" class="btn btn-danger btn-xs" data-delete-post="${esc(p.id)}">Delete</button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            `).join('')}
                        </div>
                    `}
                ` : ''}

                ${ui.profileTab === 'itineraries' ? `
                    ${myItineraries.length === 0 ? `<div class="empty-state"><p>You haven’t built any itineraries yet.</p><button type="button" class="btn btn-primary btn-sm" data-open-modal="createItinerary">+ Create Itinerary</button></div>` : `
                        <div class="cards-grid">
                            ${myItineraries.map((it) => `
                                <article class="travel-card">
                                    <div class="card-media">
                                        <img src="${esc(it.coverImage)}" alt="${esc(it.title)}">
                                        <span class="card-tag">${esc(it.provinceName)}</span>
                                        <span class="card-budget-tag">${formatPHP(it.budget)}</span>
                                    </div>
                                    <div class="card-body">
                                        <h3 class="card-title">${esc(it.title)}</h3>
                                        <p class="card-excerpt">${esc(it.summary)}</p>
                                        <div class="card-footer">
                                            <span style="font-size:12.5px;color:var(--ink-muted);">${it.days}D / ${it.nights}N</span>
                                            <div style="display:flex;gap:6px;">
                                                <button type="button" class="btn btn-primary btn-xs" data-view-itinerary="${esc(it.id)}">Open</button>
                                                <button type="button" class="btn btn-danger btn-xs" data-delete-itinerary="${esc(it.id)}">Delete</button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            `).join('')}
                        </div>
                    `}
                ` : ''}

                ${ui.profileTab === 'stamps' ? `
                    <div class="surface-card panel-body">
                        <p style="margin:0 0 14px;color:var(--ink-secondary);">Provinces stamped by <strong>${esc(user.firstName)}</strong> (${visited.length} of 81). Click any stamp to remove or visit Discover Map to add more.</p>
                        ${visited.length === 0 ? `<p style="color:var(--ink-muted);">No provinces stamped yet.</p>` : `
                            <div class="atlas-grid">
                                ${visited.map((id) => getProvinceById(id)).filter(Boolean).map((p) => `
                                    <div class="province-tile visited">
                                        <div>
                                            <span class="province-name">${esc(p.name)}</span>
                                            <span class="province-region">${esc(p.island)} &middot; ${esc(p.region)}</span>
                                        </div>
                                        <button type="button" class="check-toggle" data-toggle-visit="${esc(p.id)}" title="Remove stamp">&#10003;</button>
                                    </div>
                                `).join('')}
                            </div>
                        `}
                    </div>
                ` : ''}

                ${ui.profileTab === 'admin' ? `
                    <div class="surface-card" style="margin-bottom:20px;">
                        <div class="panel-body" style="border-bottom:1px solid var(--border-light);">
                            <h3 style="margin:0 0 4px;font-family:var(--font-display);">Demo User Accounts</h3>
                            <p style="margin:0;font-size:13px;color:var(--ink-muted);">Local browser directory mirroring Tuklas Pinas Admin User Accounts.</p>
                        </div>
                        <div class="data-table-wrap">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Traveler</th>
                                        <th>Email</th>
                                        <th>Type</th>
                                        <th>Provinces</th>
                                        <th>Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${store.state.users.map((u) => `
                                        <tr>
                                            <td><strong>${esc(u.firstName)} ${esc(u.lastName)}</strong></td>
                                            <td class="mono">${esc(u.email)}</td>
                                            <td>${esc(u.userType)}</td>
                                            <td class="mono">${store.getVisitedProvinces(u.id).length}/81</td>
                                            <td class="mono">${esc(u.joinedAt)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div class="surface-card">
                        <div class="panel-body" style="border-bottom:1px solid var(--border-light);">
                            <h3 style="margin:0 0 4px;font-family:var(--font-display);">Posts Moderation Table</h3>
                            <p style="margin:0;font-size:13px;color:var(--ink-muted);">Inspect or moderate community posts in this static demo.</p>
                        </div>
                        <div class="data-table-wrap">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Province</th>
                                        <th>Author</th>
                                        <th>Likes</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${store.state.posts.map((p) => {
                                        const a = store.getUserById(p.userId);
                                        return `
                                            <tr>
                                                <td><strong>${esc(p.title)}</strong></td>
                                                <td>${esc(p.provinceName)}</td>
                                                <td>${esc(a.firstName)} ${esc(a.lastName)}</td>
                                                <td class="mono">${p.likes.length}</td>
                                                <td>
                                                    <button type="button" class="btn btn-secondary btn-xs" data-view-post="${esc(p.id)}">View</button>
                                                    <button type="button" class="btn btn-danger btn-xs" data-delete-post="${esc(p.id)}">Remove</button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ` : ''}
            </div>
        </section>
    `;
}

/* ==================== MODALS ==================== */

function renderModal() {
    if (!ui.modal) return '';

    if (ui.modal.type === 'itinerary') {
        const it = store.state.itineraries.find((item) => item.id === ui.modal.id);
        if (!it) return '';
        const author = store.getUserById(it.userId);
        const user = store.getCurrentUser();
        const isVisited = store.getVisitedProvinces().includes(it.provinceId);
        const isOwner = user && (user.id === it.userId || user.role === 'admin');

        return `
            <div class="modal-backdrop" data-close-backdrop>
                <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-it-title">
                    <div class="modal-header">
                        <h3 id="modal-it-title">${esc(it.title)}</h3>
                        <button type="button" class="modal-close" data-close-modal aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div style="border-radius:12px;overflow:hidden;margin-bottom:18px;aspect-ratio:16/9;background:var(--bg-subtle);">
                            <img src="${esc(it.coverImage)}" alt="${esc(it.title)}" style="width:100%;height:100%;object-fit:cover;">
                        </div>

                        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:16px;">
                            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                                <span class="distance-pill">${esc(it.provinceName)} &middot; ${esc(it.island)}</span>
                                <span class="place-chip">${it.days} Days, ${it.nights} Nights</span>
                                <span class="place-chip mono" style="font-weight:700;color:var(--sun-600);">Budget: ${formatPHP(it.budget)}</span>
                            </div>
                            <button type="button" class="btn btn-xs ${isVisited ? 'btn-emerald' : 'btn-secondary'}" data-toggle-visit="${esc(it.provinceId)}">
                                ${isVisited ? '✓ Province Visited' : '+ Mark Province Visited'}
                            </button>
                        </div>

                        <p style="margin:0 0 18px;color:var(--ink-secondary);">${esc(it.summary)}</p>

                        <h4 style="margin:0 0 14px;font-family:var(--font-display);">Day-by-Day Itinerary Timeline</h4>
                        <div class="timeline">
                            ${(it.schedule || []).map((dayObj) => `
                                <div class="timeline-day">
                                    <span class="timeline-day-badge">${dayObj.day}</span>
                                    <div class="timeline-day-head">
                                        <h4>Day ${dayObj.day}: ${esc(dayObj.label || it.provinceName)}</h4>
                                    </div>
                                    ${(dayObj.stops || []).map((st) => `
                                        <div class="stop-row">
                                            <span class="stop-time">${esc(st.time)}</span>
                                            <div>
                                                <strong style="display:block;color:var(--ink-primary);">${esc(st.place)}</strong>
                                                <span style="color:var(--ink-secondary);">${esc(st.activity)}</span>
                                            </div>
                                            <span class="stop-expense">${formatPHP(st.expense)}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            `).join('')}
                        </div>

                        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;padding-top:16px;border-top:1px solid var(--border-light);">
                            <span style="font-size:13px;color:var(--ink-muted);">Published by <strong>${esc(author.firstName)} ${esc(author.lastName)}</strong> on ${esc(it.createdAt)}</span>
                            <div style="display:flex;gap:8px;">
                                ${isOwner ? `<button type="button" class="btn btn-danger btn-sm" data-delete-itinerary="${esc(it.id)}">Delete</button>` : ''}
                                <button type="button" class="btn btn-secondary btn-sm" data-close-modal>Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    if (ui.modal.type === 'createItinerary') {
        return `
            <div class="modal-backdrop" data-close-backdrop>
                <div class="modal-card" role="dialog" aria-modal="true">
                    <div class="modal-header">
                        <h3>Create Travel Itinerary</h3>
                        <button type="button" class="modal-close" data-close-modal aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="create-itinerary-form">
                            <div class="form-grid" style="margin-bottom:16px;">
                                <div class="form-field full">
                                    <label class="form-label" for="ci-title">Itinerary Title</label>
                                    <input type="text" id="ci-title" class="input" placeholder="e.g., Batanes Rolling Hills & Sabtang Stone Villages" required>
                                </div>
                                <div class="form-field">
                                    <label class="form-label" for="ci-province">Province</label>
                                    <select id="ci-province" class="select" required>
                                        ${PROVINCES_81.map((p) => `<option value="${esc(p.id)}" ${p.id === (ui.modal.provinceId || 'batanes') ? 'selected' : ''}>${esc(p.name)} (${esc(p.island)})</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-field">
                                    <label class="form-label" for="ci-budget">Total Estimated Budget (PHP)</label>
                                    <input type="number" id="ci-budget" class="input" min="500" step="100" value="9500" required>
                                </div>
                                <div class="form-field">
                                    <label class="form-label" for="ci-days">No. of Days</label>
                                    <input type="number" id="ci-days" class="input" min="1" max="7" value="2" required>
                                </div>
                                <div class="form-field">
                                    <label class="form-label" for="ci-nights">Nights</label>
                                    <input type="number" id="ci-nights" class="input" min="0" max="7" value="1" required>
                                </div>
                                <div class="form-field full">
                                    <label class="form-label" for="ci-summary">Trip Overview</label>
                                    <textarea id="ci-summary" class="textarea" rows="2" placeholder="Highlight what makes this route memorable..." required></textarea>
                                </div>
                                <div class="form-field full">
                                    <label class="form-label" for="ci-photo">Cover Photo (optional — uses Philippine travel photo if left blank)</label>
                                    <input type="file" id="ci-photo" class="input" accept="image/*">
                                </div>
                            </div>

                            <h4 style="margin:0 0 10px;font-family:var(--font-display);">Day-by-Day Stops</h4>
                            <div id="ci-days-container"></div>

                            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
                                <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
                                <button type="submit" class="btn btn-primary">Publish Itinerary</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }

    if (ui.modal.type === 'post') {
        const post = store.state.posts.find((p) => p.id === ui.modal.id);
        if (!post) return '';
        const author = store.getUserById(post.userId);
        const user = store.getCurrentUser();
        const liked = user && post.likes.includes(user.id);
        const disliked = user && post.dislikes.includes(user.id);

        return `
            <div class="modal-backdrop" data-close-backdrop>
                <div class="modal-card" role="dialog" aria-modal="true">
                    <div class="modal-header">
                        <h3>${esc(post.title)}</h3>
                        <button type="button" class="modal-close" data-close-modal aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div style="border-radius:12px;overflow:hidden;margin-bottom:16px;aspect-ratio:16/9;">
                            <img src="${esc(post.coverImage)}" alt="${esc(post.title)}" style="width:100%;height:100%;object-fit:cover;">
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
                            <span class="distance-pill">${esc(post.provinceName)}</span>
                            <span style="font-size:13px;color:var(--ink-muted);">By <strong>${esc(author.firstName)} ${esc(author.lastName)}</strong> &middot; ${esc(post.createdAt)}</span>
                        </div>
                        <p style="font-size:15px;line-height:1.7;margin:0 0 18px;color:var(--ink-primary);">${esc(post.body)}</p>

                        <div class="reactions" style="margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid var(--border-light);width:100%;">
                            <button type="button" class="reaction-btn ${liked ? 'active-like' : ''}" data-react-like="${esc(post.id)}">&#128077; Like (${post.likes.length})</button>
                            <button type="button" class="reaction-btn ${disliked ? 'active-dislike' : ''}" data-react-dislike="${esc(post.id)}">&#128078; Dislike (${post.dislikes.length})</button>
                        </div>

                        <h4 style="margin:0 0 10px;font-family:var(--font-display);">Comments (${post.comments.length})</h4>
                        <form id="add-comment-form" data-post-id="${esc(post.id)}" style="display:flex;gap:8px;margin-bottom:14px;">
                            <input type="text" id="comment-input" class="input" placeholder="Share a travel tip or question..." required>
                            <button type="submit" class="btn btn-primary btn-sm">Comment</button>
                        </form>

                        <div class="comments-list">
                            ${post.comments.length === 0 ? `<p style="color:var(--ink-muted);font-size:13.5px;">No comments yet. Start the conversation!</p>` : post.comments.map((c) => {
                                const cAuthor = store.getUserById(c.userId);
                                return `
                                    <div class="comment-item">
                                        <div class="comment-head">
                                            <strong>${esc(cAuthor.firstName)} ${esc(cAuthor.lastName)}</strong>
                                            <span class="mono" style="color:var(--ink-muted);">${esc(c.createdAt)}</span>
                                        </div>
                                        <p class="comment-body">${esc(c.body)}</p>
                                        <div style="margin-top:6px;">
                                            <button type="button" class="btn btn-ghost btn-xs" data-open-reply="${esc(c.id)}">Reply</button>
                                        </div>
                                        ${ui.replyOpenFor === c.id ? `
                                            <form class="reply-form" data-post-id="${esc(post.id)}" data-comment-id="${esc(c.id)}" style="display:flex;gap:8px;margin-top:8px;">
                                                <input type="text" class="input" placeholder="Write a reply..." required>
                                                <button type="submit" class="btn btn-primary btn-xs">Send</button>
                                            </form>
                                        ` : ''}
                                        ${c.replies?.length ? `
                                            <div class="reply-list">
                                                ${c.replies.map((r) => {
                                                    const rAuthor = store.getUserById(r.userId);
                                                    return `
                                                        <div>
                                                            <div class="comment-head">
                                                                <strong>${esc(rAuthor.firstName)} ${esc(rAuthor.lastName)}</strong>
                                                                <span class="mono" style="color:var(--ink-muted);">${esc(r.createdAt)}</span>
                                                            </div>
                                                            <p class="comment-body">${esc(r.body)}</p>
                                                        </div>
                                                    `;
                                                }).join('')}
                                            </div>
                                        ` : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    if (ui.modal.type === 'editPost') {
        const existing = ui.modal.id ? store.state.posts.find((p) => p.id === ui.modal.id) : null;
        return `
            <div class="modal-backdrop" data-close-backdrop>
                <div class="modal-card" role="dialog" aria-modal="true">
                    <div class="modal-header">
                        <h3>${existing ? 'Edit Travel Post' : 'Write Travel Post'}</h3>
                        <button type="button" class="modal-close" data-close-modal aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="save-post-form" data-edit-id="${esc(existing?.id || '')}">
                            <div class="form-grid">
                                <div class="form-field full">
                                    <label class="form-label" for="ep-title">Title</label>
                                    <input type="text" id="ep-title" class="input" value="${esc(existing?.title || '')}" placeholder="e.g., Sunrise Coffee Over Sagada's Sea of Clouds" required>
                                </div>
                                <div class="form-field full">
                                    <label class="form-label" for="ep-province">Province</label>
                                    <select id="ep-province" class="select" required>
                                        ${PROVINCES_81.map((p) => `<option value="${esc(p.id)}" ${p.id === (existing?.provinceId || 'palawan') ? 'selected' : ''}>${esc(p.name)} (${esc(p.region)})</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-field full">
                                    <label class="form-label" for="ep-body">Story &amp; Travel Tips</label>
                                    <textarea id="ep-body" class="textarea" rows="4" placeholder="Share route advice, best visiting hours, or local food recommendations..." required>${esc(existing?.body || '')}</textarea>
                                </div>
                                <div class="form-field full">
                                    <label class="form-label" for="ep-photo">Upload Cover Photo (optional)</label>
                                    <input type="file" id="ep-photo" class="input" accept="image/*">
                                </div>
                            </div>
                            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
                                <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
                                <button type="submit" class="btn btn-primary">${existing ? 'Save Changes' : 'Publish Post'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }

    if (ui.modal.type === 'editProfile') {
        const user = store.getCurrentUser();
        if (!user) return '';
        return `
            <div class="modal-backdrop" data-close-backdrop>
                <div class="modal-card narrow" role="dialog" aria-modal="true">
                    <div class="modal-header">
                        <h3>Update Profile</h3>
                        <button type="button" class="modal-close" data-close-modal aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="edit-profile-form">
                            <div class="form-grid">
                                <div class="form-field">
                                    <label class="form-label" for="pr-first">First Name</label>
                                    <input type="text" id="pr-first" class="input" value="${esc(user.firstName)}" required>
                                </div>
                                <div class="form-field">
                                    <label class="form-label" for="pr-last">Last Name</label>
                                    <input type="text" id="pr-last" class="input" value="${esc(user.lastName)}" required>
                                </div>
                                <div class="form-field full">
                                    <label class="form-label" for="pr-type">Traveler Title</label>
                                    <input type="text" id="pr-type" class="input" value="${esc(user.userType)}" required>
                                </div>
                                <div class="form-field full">
                                    <label class="form-label" for="pr-bio">Bio</label>
                                    <textarea id="pr-bio" class="textarea" rows="3">${esc(user.bio)}</textarea>
                                </div>
                            </div>
                            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
                                <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
                                <button type="submit" class="btn btn-primary">Save Profile</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }

    if (ui.modal.type === 'auth') {
        return `
            <div class="modal-backdrop" data-close-backdrop>
                <div class="modal-card narrow" role="dialog" aria-modal="true">
                    <div class="modal-header">
                        <h3>${ui.authMode === 'login' ? 'Demo Sign In' : 'Create Local Demo Account'}</h3>
                        <button type="button" class="modal-close" data-close-modal aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div style="background:var(--sun-100);color:#7c3e06;padding:10px 12px;border-radius:8px;font-size:12.5px;margin-bottom:16px;">
                            <strong>Static Demo Notice:</strong> Accounts are simulated locally in your browser’s <code>localStorage</code> and are not synced to a live server.
                        </div>

                        <div class="filter-tabs" style="margin-bottom:16px;">
                            <button type="button" class="filter-tab ${ui.authMode === 'login' ? 'active' : ''}" data-auth-mode="login">Sign In / Switch</button>
                            <button type="button" class="filter-tab ${ui.authMode === 'register' ? 'active' : ''}" data-auth-mode="register">Register Local Account</button>
                        </div>

                        ${ui.authError ? `<div style="background:var(--coral-100);color:var(--coral-600);padding:9px 12px;border-radius:8px;font-size:13px;margin-bottom:14px;">${esc(ui.authError)}</div>` : ''}

                        ${ui.authMode === 'login' ? `
                            <form id="demo-login-form" style="margin-bottom:18px;">
                                <div class="form-field" style="margin-bottom:12px;">
                                    <label class="form-label" for="auth-email">Demo Account Email</label>
                                    <input type="email" id="auth-email" class="input" placeholder="melvin@tuklaspinas.demo" required>
                                </div>
                                <button type="submit" class="btn btn-primary" style="width:100%;">Sign In</button>
                            </form>

                            <div style="border-top:1px solid var(--border-light);padding-top:14px;">
                                <div style="font-size:12px;font-weight:600;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">One-Click Demo Accounts</div>
                                <div style="display:flex;flex-direction:column;gap:8px;">
                                    ${store.state.users.map((u) => `
                                        <button type="button" class="nearby-item" style="width:100%;text-align:left;" data-quick-login="${esc(u.id)}">
                                            <div>
                                                <strong style="font-size:13.5px;">${esc(u.firstName)} ${esc(u.lastName)}</strong>
                                                <div class="nearby-meta">${esc(u.userType)} &middot; ${esc(u.email)}</div>
                                            </div>
                                            <span class="distance-pill">${store.getVisitedProvinces(u.id).length}/81</span>
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        ` : `
                            <form id="demo-register-form">
                                <div class="form-grid">
                                    <div class="form-field">
                                        <label class="form-label" for="reg-first">First Name</label>
                                        <input type="text" id="reg-first" class="input" required>
                                    </div>
                                    <div class="form-field">
                                        <label class="form-label" for="reg-last">Last Name</label>
                                        <input type="text" id="reg-last" class="input" required>
                                    </div>
                                    <div class="form-field full">
                                        <label class="form-label" for="reg-email">Email Address</label>
                                        <input type="email" id="reg-email" class="input" placeholder="you@example.com" required>
                                    </div>
                                    <div class="form-field full">
                                        <label class="form-label" for="reg-type">Traveler Style</label>
                                        <select id="reg-type" class="select">
                                            <option value="Project 81 Explorer">Project 81 Explorer</option>
                                            <option value="Island Hopper">Island Hopper</option>
                                            <option value="Weekend Backpacker">Weekend Backpacker</option>
                                            <option value="Mountain & Heritage Trekker">Mountain &amp; Heritage Trekker</option>
                                        </select>
                                    </div>
                                </div>
                                <button type="submit" class="btn btn-primary" style="width:100%;margin-top:16px;">Create Local Demo Account</button>
                            </form>
                        `}
                    </div>
                </div>
            </div>
        `;
    }

    return '';
}

function renderFooter() {
    return `
        <footer class="site-footer">
            <div class="container footer-inner">
                <div>
                    <strong>Tuklas Pinas</strong> &mdash; Intelligent Itinerary Guide with Geolocation for Project 81 Travelers in the Philippines.
                </div>
                <div style="display:flex;gap:16px;align-items:center;">
                    <a href="https://github.com/melvingerardo04/TuklasPinas" target="_blank" rel="noopener" style="color:var(--ocean-700);font-weight:600;">Source Code (Laravel + Vue)</a>
                    <a href="https://portfolio-melvs0604.vercel.app" target="_blank" rel="noopener" style="color:var(--ink-secondary);">Melvin Gerardo Portfolio</a>
                </div>
            </div>
        </footer>
    `;
}

function buildDayInputs(daysCount) {
    const container = document.getElementById('ci-days-container');
    if (!container) return;
    const count = Math.max(1, Math.min(7, Number(daysCount) || 1));
    container.innerHTML = Array.from({ length: count }, (_, idx) => {
        const d = idx + 1;
        return `
            <div class="day-builder-card" data-day-card="${d}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <strong style="font-size:13.5px;">Day ${d}</strong>
                    <input type="text" class="input" data-day-label="${d}" placeholder="Day ${d} theme (e.g., Island Hopping)" style="max-width:260px;padding:6px 10px;">
                </div>
                <div class="day-builder-row">
                    <input type="time" class="input" data-stop-time="${d}" value="09:00" required>
                    <input type="text" class="input" data-stop-place="${d}" placeholder="Destination & activity (e.g., Basco Lighthouse — sunset walk)" required>
                    <input type="number" class="input" data-stop-expense="${d}" placeholder="₱ Cost" value="500" min="0">
                    <span style="font-size:12px;color:var(--ink-muted);">PHP</span>
                </div>
            </div>
        `;
    }).join('');
}

function readFileAsDataURL(file) {
    return new Promise((resolve) => {
        if (!file) return resolve('');
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
    });
}

function mountMapIfVisible() {
    if (ui.view !== 'discover') {
        mapController.destroy();
        return;
    }
    const itineraryProvinceIds = store.state.itineraries.map((i) => i.provinceId);
    mapController.mount('ph-map', {
        visitedIds: store.getVisitedProvinces(),
        itineraryProvinceIds,
        userLocation: ui.userLocation,
        onToggleVisited: (provId) => {
            const res = store.toggleVisitedProvince(provId);
            if (res.needsAuth) {
                ui.modal = { type: 'auth' };
                ui.authMode = 'login';
                render();
                return;
            }
            const prov = getProvinceById(provId);
            showToast(res.added ? `Stamped ${prov?.name} on your Project 81 map!` : `Removed ${prov?.name} stamp.`);
            render();
        },
        onSelectProvince: (prov) => {
            const match = store.state.itineraries.find((it) => it.provinceId === prov.id);
            if (match) {
                ui.modal = { type: 'itinerary', id: match.id };
            } else {
                ui.modal = { type: 'createItinerary', provinceId: prov.id };
            }
            render();
        }
    });
}

function render() {
    let mainHtml = '';
    if (ui.view === 'discover') mainHtml = renderDiscoverView();
    else if (ui.view === 'itineraries') mainHtml = renderItinerariesView();
    else if (ui.view === 'posts') mainHtml = renderPostsView();
    else if (ui.view === 'todo') mainHtml = renderTodoView();
    else if (ui.view === 'profile') mainHtml = renderProfileView();

    appEl.innerHTML = `
        ${renderHeader()}
        <main>${mainHtml}</main>
        ${renderFooter()}
        ${renderModal()}
    `;

    bindEvents();
    mountMapIfVisible();
    renderToast();

    if (ui.modal?.type === 'createItinerary') {
        buildDayInputs(document.getElementById('ci-days')?.value || 2);
    }
}

/* ==================== EVENT BINDINGS ==================== */

function bindEvents() {
    // Primary nav
    appEl.querySelectorAll('[data-nav]').forEach((el) => {
        el.addEventListener('click', () => {
            ui.view = el.getAttribute('data-nav');
            ui.mobileMenuOpen = false;
            window.scrollTo({ top: 0, behavior: 'smooth' });
            render();
        });
    });

    document.getElementById('btn-mobile-menu')?.addEventListener('click', () => {
        ui.mobileMenuOpen = !ui.mobileMenuOpen;
        render();
    });

    document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
        store.reset();
        ui.modal = null;
        showToast('Demo data restored to defaults.');
        render();
    });

    // GPS & City presets
    document.getElementById('btn-use-gps')?.addEventListener('click', requestLiveGeolocation);
    appEl.querySelectorAll('[data-city-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const name = btn.getAttribute('data-city-preset');
            const preset = CITY_PRESETS.find((c) => c.name === name);
            if (!preset) return;
            ui.userLocation = { label: `${preset.name} (Preset)`, lat: preset.lat, lng: preset.lng, isPreset: preset.name };
            showToast(`Location set to ${preset.name} — nearby itineraries updated.`);
            render();
        });
    });

    // Atlas filters & search
    appEl.querySelectorAll('[data-atlas-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
            ui.atlasFilter = btn.getAttribute('data-atlas-filter');
            render();
        });
    });

    const atlasSearch = document.getElementById('atlas-search');
    atlasSearch?.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        ui.atlasQuery = e.target.value;
        render();
        const fresh = document.getElementById('atlas-search');
        if (fresh) {
            fresh.focus();
            fresh.setSelectionRange(pos, pos);
        }
    });

    appEl.querySelectorAll('[data-toggle-visit]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const provId = btn.getAttribute('data-toggle-visit');
            const res = store.toggleVisitedProvince(provId);
            if (res.needsAuth) {
                ui.modal = { type: 'auth' };
                ui.authMode = 'login';
                render();
                return;
            }
            const prov = getProvinceById(provId);
            showToast(res.added ? `Stamped ${prov?.name} as visited!` : `Removed ${prov?.name} stamp.`);
            render();
        });
    });

    appEl.querySelectorAll('[data-focus-province]').forEach((tile) => {
        tile.addEventListener('click', () => {
            const prov = getProvinceById(tile.getAttribute('data-focus-province'));
            if (!prov) return;
            document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => mapController.focusProvince(prov), 250);
        });
    });

    // Itinerary filters
    const itSearch = document.getElementById('it-search');
    itSearch?.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        ui.itQuery = e.target.value;
        render();
        const fresh = document.getElementById('it-search');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
    });
    document.getElementById('it-island')?.addEventListener('change', (e) => { ui.itIsland = e.target.value; render(); });
    document.getElementById('it-budget')?.addEventListener('change', (e) => { ui.itMaxBudget = e.target.value; render(); });

    // Post filters
    const postSearch = document.getElementById('post-search');
    postSearch?.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        ui.postQuery = e.target.value;
        render();
        const fresh = document.getElementById('post-search');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
    });
    document.getElementById('post-province')?.addEventListener('change', (e) => { ui.postProvince = e.target.value; render(); });
    document.getElementById('post-author')?.addEventListener('change', (e) => { ui.postAuthor = e.target.value; render(); });

    // Modals open/close
    appEl.querySelectorAll('[data-view-itinerary]').forEach((btn) => {
        btn.addEventListener('click', () => {
            ui.modal = { type: 'itinerary', id: btn.getAttribute('data-view-itinerary') };
            render();
        });
    });

    appEl.querySelectorAll('[data-view-post]').forEach((btn) => {
        btn.addEventListener('click', () => {
            ui.modal = { type: 'post', id: btn.getAttribute('data-view-post') };
            ui.replyOpenFor = null;
            render();
        });
    });

    appEl.querySelectorAll('[data-edit-post]').forEach((btn) => {
        btn.addEventListener('click', () => {
            ui.modal = { type: 'editPost', id: btn.getAttribute('data-edit-post') };
            render();
        });
    });

    appEl.querySelectorAll('[data-open-modal]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const type = btn.getAttribute('data-open-modal');
            if ((type === 'createItinerary' || type === 'editPost') && !store.getCurrentUser()) {
                ui.modal = { type: 'auth' };
                ui.authMode = 'login';
            } else {
                ui.modal = { type };
            }
            render();
        });
    });

    appEl.querySelectorAll('[data-open-auth]').forEach((btn) => {
        btn.addEventListener('click', () => {
            ui.authMode = btn.getAttribute('data-open-auth') || 'login';
            ui.authError = '';
            ui.modal = { type: 'auth' };
            render();
        });
    });

    appEl.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => { ui.modal = null; render(); });
    });

    appEl.querySelector('[data-close-backdrop]')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) { ui.modal = null; render(); }
    });

    // Post reactions & delete
    appEl.querySelectorAll('[data-react-like]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const res = store.toggleReaction(btn.getAttribute('data-react-like'), 'like');
            if (res.needsAuth) { ui.modal = { type: 'auth' }; render(); return; }
            render();
        });
    });

    appEl.querySelectorAll('[data-react-dislike]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const res = store.toggleReaction(btn.getAttribute('data-react-dislike'), 'dislike');
            if (res.needsAuth) { ui.modal = { type: 'auth' }; render(); return; }
            render();
        });
    });

    appEl.querySelectorAll('[data-delete-post]').forEach((btn) => {
        btn.addEventListener('click', () => {
            store.deletePost(btn.getAttribute('data-delete-post'));
            showToast('Post deleted.');
            render();
        });
    });

    appEl.querySelectorAll('[data-delete-itinerary]').forEach((btn) => {
        btn.addEventListener('click', () => {
            store.deleteItinerary(btn.getAttribute('data-delete-itinerary'));
            ui.modal = null;
            showToast('Itinerary removed.');
            render();
        });
    });

    // Comments & replies
    document.getElementById('add-comment-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const postId = e.currentTarget.getAttribute('data-post-id');
        const input = document.getElementById('comment-input');
        if (!input?.value.trim()) return;
        const res = store.addComment(postId, input.value);
        if (res.needsAuth) { ui.modal = { type: 'auth' }; render(); return; }
        showToast('Comment added.');
        render();
    });

    appEl.querySelectorAll('[data-open-reply]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-open-reply');
            ui.replyOpenFor = ui.replyOpenFor === id ? null : id;
            render();
        });
    });

    appEl.querySelectorAll('.reply-form').forEach((form) => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const postId = form.getAttribute('data-post-id');
            const commentId = form.getAttribute('data-comment-id');
            const input = form.querySelector('input');
            if (!input?.value.trim()) return;
            const res = store.addReply(postId, commentId, input.value);
            if (res.needsAuth) { ui.modal = { type: 'auth' }; render(); return; }
            ui.replyOpenFor = null;
            showToast('Reply posted.');
            render();
        });
    });

    // Create itinerary builder
    document.getElementById('ci-days')?.addEventListener('change', (e) => {
        buildDayInputs(e.target.value);
    });

    document.getElementById('create-itinerary-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const provinceId = document.getElementById('ci-province').value;
        const prov = getProvinceById(provinceId);
        const title = document.getElementById('ci-title').value.trim();
        const budget = Number(document.getElementById('ci-budget').value) || 0;
        const days = Math.max(1, Number(document.getElementById('ci-days').value) || 1);
        const nights = Math.max(0, Number(document.getElementById('ci-nights').value) || 0);
        const summary = document.getElementById('ci-summary').value.trim();
        const photoFile = document.getElementById('ci-photo').files?.[0];
        const uploadedUrl = await readFileAsDataURL(photoFile);

        const schedule = [];
        const places = [];
        document.querySelectorAll('[data-day-card]').forEach((card) => {
            const d = Number(card.getAttribute('data-day-card'));
            const label = card.querySelector(`[data-day-label="${d}"]`)?.value.trim() || `${prov.name} Exploration`;
            const time = card.querySelector(`[data-stop-time="${d}"]`)?.value || '09:00';
            const placeText = card.querySelector(`[data-stop-place="${d}"]`)?.value.trim() || prov.name;
            const expense = Number(card.querySelector(`[data-stop-expense="${d}"]`)?.value) || 0;
            const [placePart, ...rest] = placeText.split('—');
            const placeName = placePart.trim();
            places.push(placeName);
            schedule.push({
                day: d,
                label,
                stops: [{ time, place: placeName, activity: rest.join('—').trim() || placeText, expense }]
            });
        });

        const fallbackPhotos = ['./img/el-nido.jpg', './img/mayon.jpg', './img/banaue.jpg', './img/3.jpg', './img/4.jpg'];
        const coverImage = uploadedUrl || fallbackPhotos[store.state.itineraries.length % fallbackPhotos.length];

        store.addItinerary({
            provinceId: prov.id,
            provinceName: prov.name,
            island: prov.island,
            title,
            days,
            nights,
            budget,
            coverImage,
            places,
            summary,
            schedule
        });

        ui.modal = null;
        ui.view = 'itineraries';
        showToast(`Published itinerary for ${prov.name}!`);
        render();
    });

    // Save / Edit Post
    document.getElementById('save-post-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = e.currentTarget.getAttribute('data-edit-id') || null;
        const title = document.getElementById('ep-title').value.trim();
        const provinceId = document.getElementById('ep-province').value;
        const prov = getProvinceById(provinceId);
        const body = document.getElementById('ep-body').value.trim();
        const photoFile = document.getElementById('ep-photo').files?.[0];
        const uploadedUrl = await readFileAsDataURL(photoFile);

        const res = store.savePost({
            id,
            title,
            provinceId: prov.id,
            provinceName: prov.name,
            body,
            coverImage: uploadedUrl || undefined
        });

        ui.modal = null;
        showToast(res.updated ? 'Post updated.' : 'Travel post published!');
        render();
    });

    // Todo actions
    document.getElementById('todo-add-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('todo-input');
        const prov = document.getElementById('todo-province')?.value || 'General';
        if (!input?.value.trim()) return;
        store.addTodo(input.value, prov);
        showToast('Task added to your travel checklist.');
        render();
    });

    appEl.querySelectorAll('[data-todo-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
            store.toggleTodo(btn.getAttribute('data-todo-toggle'));
            render();
        });
    });

    appEl.querySelectorAll('[data-todo-delete]').forEach((btn) => {
        btn.addEventListener('click', () => {
            store.deleteTodo(btn.getAttribute('data-todo-delete'));
            showToast('Task deleted.');
            render();
        });
    });

    // Profile tabs, avatar upload, edit profile, auth
    appEl.querySelectorAll('[data-profile-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
            ui.profileTab = btn.getAttribute('data-profile-tab');
            render();
        });
    });

    document.getElementById('avatar-upload')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await readFileAsDataURL(file);
        if (url) {
            store.updateProfile({ avatar: url });
            showToast('Profile photo updated locally.');
            render();
        }
    });

    document.getElementById('edit-profile-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        store.updateProfile({
            firstName: document.getElementById('pr-first').value.trim(),
            lastName: document.getElementById('pr-last').value.trim(),
            userType: document.getElementById('pr-type').value.trim(),
            bio: document.getElementById('pr-bio').value.trim()
        });
        ui.modal = null;
        showToast('Profile updated.');
        render();
    });

    document.getElementById('btn-logout')?.addEventListener('click', () => {
        store.logout();
        showToast('Signed out of demo account.');
        render();
    });

    appEl.querySelectorAll('[data-auth-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
            ui.authMode = btn.getAttribute('data-auth-mode');
            ui.authError = '';
            render();
        });
    });

    document.getElementById('demo-login-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = store.login(document.getElementById('auth-email').value);
        if (!res.ok) {
            ui.authError = res.error;
            render();
            return;
        }
        ui.modal = null;
        showToast(`Welcome back, ${res.user.firstName}!`);
        render();
    });

    appEl.querySelectorAll('[data-quick-login]').forEach((btn) => {
        btn.addEventListener('click', () => {
            store.switchUser(btn.getAttribute('data-quick-login'));
            const u = store.getCurrentUser();
            ui.modal = null;
            showToast(`Switched to ${u.firstName} ${u.lastName}.`);
            render();
        });
    });

    document.getElementById('demo-register-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = store.register({
            firstName: document.getElementById('reg-first').value,
            lastName: document.getElementById('reg-last').value,
            email: document.getElementById('reg-email').value,
            userType: document.getElementById('reg-type').value
        });
        if (!res.ok) {
            ui.authError = res.error;
            render();
            return;
        }
        ui.modal = null;
        showToast(`Created local demo account for ${res.user.firstName}!`);
        render();
    });
}

// Initial render
render();
