// Home page: "Latest Listings" with real listings from Firestore
// Based on Tomyris's home.js; connected to the listings store by Zhanerke.
//
// Shows the newest active listings. If loading fails or there are none,
// the example cards written in index.html stay on the page.

import './listings-data.js';

const grid = document.getElementById('LatestItemsGrid');
const COUNT = 6;
let latest = [];

const TEXT = {
    en: {
        buy: 'Buy', rent: 'Rent', service: 'Service', notes: 'Notes', free: 'Free',
        perDay: ' / day', perWeek: ' / week', perHour: ' / hour',
        justNow: 'Just now', min: 'm ago', hour: 'h ago', day: 'd ago',
        campus: 'Ewha Campus', save: 'Save to favorites'
    },
    ko: {
        buy: '판매', rent: '대여', service: '서비스', notes: '노트', free: '무료',
        perDay: ' / 일', perWeek: ' / 주', perHour: ' / 시간',
        justNow: '방금', min: '분 전', hour: '시간 전', day: '일 전',
        campus: '이화 캠퍼스', save: '찜하기'
    }
};

function currentLang() {
    return document.documentElement.getAttribute('lang') === 'ko' ? 'ko' : 'en';
}

// Badge colour/text: study notes get "Notes", otherwise the listing type
function badgeType(listing) {
    if (listing.category === 'study_notes') return 'notes';
    if (listing.listingType === 'rent' || listing.listingType === 'service') return listing.listingType;
    return 'buy';
}

function priceText(listing, t) {
    if (listing.isFree || listing.priceUnit === 'free') return t.free;
    const units = { per_day: t.perDay, per_week: t.perWeek, per_hour: t.perHour };
    return '₩' + Number(listing.price || 0).toLocaleString('ko-KR') + (units[listing.priceUnit] || '');
}

function agoText(ms, t) {
    if (!ms) return '';
    const minutes = Math.floor(Math.max(0, Date.now() - ms) / 60000);
    if (minutes < 1) return t.justNow;
    if (minutes < 60) return minutes + t.min;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + t.hour;
    return Math.floor(hours / 24) + t.day;
}

// Small helper: element with a class and plain text (text is never read as HTML)
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function createCard(listing, t) {
    const type = badgeType(listing);
    const link = 'item-detail.html?id=' + encodeURIComponent(listing.listingId);
    const image = listing.imageUrl || 'images/ewha.jpg';

    const card = el('a', 'item-card');
    card.href = link;

    const wrap = el('div', 'item-img-wrap');
    wrap.appendChild(el('span', 'item-badge badge-' + type, t[type]));

    const img = el('img');
    img.src = image;
    img.alt = listing.title || '';
    img.loading = 'lazy';
    img.addEventListener('error', function () {
        if (!img.src.endsWith('/images/ewha.jpg')) img.src = 'images/ewha.jpg';
    }, { once: true });
    wrap.appendChild(img);

    // Heart button: favorites.js reads these data-fav-* values when it is clicked
    const fav = el('button', 'fav-btn', '🤍');
    fav.type = 'button';
    fav.setAttribute('aria-label', t.save);
    fav.dataset.favId = listing.listingId;
    fav.dataset.favTitle = listing.title || '';
    fav.dataset.favPrice = priceText(listing, t);
    fav.dataset.favImage = image;
    fav.dataset.favLink = link;
    fav.dataset.favLocation = listing.location || '';
    fav.dataset.favCategory = listing.category || '';
    fav.dataset.favCondition = listing.condition || '';
    fav.dataset.favType = listing.listingType || '';
    fav.addEventListener('click', function (event) { event.preventDefault(); });
    wrap.appendChild(fav);
    card.appendChild(wrap);

    const info = el('div', 'item-info');
    info.appendChild(el('p', 'item-price', priceText(listing, t)));
    info.appendChild(el('p', 'item-title', listing.title || ''));
    const meta = el('div', 'item-meta');
    meta.appendChild(el('span', '', '📍 ' + (listing.location || t.campus)));
    meta.appendChild(el('span', '', agoText(listing.createdAt, t)));
    info.appendChild(meta);
    card.appendChild(info);

    return card;
}

function render() {
    if (!grid || latest.length === 0) return; // keep the example cards
    const t = TEXT[currentLang()];
    grid.replaceChildren(...latest.map(function (listing) { return createCard(listing, t); }));
}

async function loadLatest() {
    if (!grid) return;
    try {
        latest = await window.EwhaListings.store.getLatestListings(COUNT);
        render();
    } catch (error) {
        console.warn('[home] could not load latest listings, keeping example cards', error);
    }
}

// Redraw the cards when the EN / KO toggle changes the page language
new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang']
});

loadLatest();
