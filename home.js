// Owner: Tomyris

import { listLatestListings } from './listings-data.js';

const grid = document.getElementById('LatestItemsGrid');

const TYPE_META = {
    buy: { badgeClass: 'badge-buy', key: 'badge.buy', en: 'Buy', ko: '판매' },
    rent: { badgeClass: 'badge-rent', key: 'badge.rent', en: 'Rent', ko: '대여' },
    notes: { badgeClass: 'badge-notes', key: 'badge.notes', en: 'Notes', ko: '노트' },
    service: { badgeClass: 'badge-service', key: 'badge.service', en: 'Service', ko: '서비스' }
};

function getLang() {
    return document.documentElement.getAttribute('lang') === 'ko' ? 'ko' : 'en';
}

function formatPrice(item, lang) {
    if (item.isFree || Number(item.price) === 0) {
        return lang === 'ko' ? '무료' : 'Free';
    }
    const formatted = `₩${Number(item.price || 0).toLocaleString()}`;
    return item.type === 'rent' ? `${formatted} / day` : formatted;
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function createCard(item) {
    const lang = getLang();
    const meta = TYPE_META[item.type] || TYPE_META.buy;
    const imgUrl = (Array.isArray(item.images) && item.images[0])
        ? item.images[0]
        : 'images/Calculus_textbook.jpg';

    const card = document.createElement('a');
    card.href = `item-detail.html?id=${encodeURIComponent(item.id)}`;
    card.className = 'item-card';

    card.innerHTML = `
        <div class="item-img-wrap">
            <span class="item-badge ${meta.badgeClass}" data-i18n="${meta.key}">${meta[lang]}</span>
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}">
            <button class="fav-btn" type="button" data-fav-id="${escapeHtml(item.id)}" aria-label="Save to favorites" onclick="event.preventDefault();">❤️</button>
        </div>
        <div class="item-info">
            <p class="item-price">${escapeHtml(formatPrice(item, lang))}</p>
            <p class="item-title">${escapeHtml(item.title)}</p>
            <div class="item-meta">
                <span>📍 ${escapeHtml(item.location || 'Ewha Campus')}</span>
                <span>${escapeHtml(item.condition || '')}</span>
            </div>
        </div>
    `;
    return card;
}

async function loadLatestItems() {
    if (!grid) return;
    try {
        const items = await listLatestListings(6);
        if (!items || items.length === 0) return; // оставляем демо-карточки, если в базе пусто

        grid.innerHTML = '';
        items.forEach(item => grid.appendChild(createCard(item)));
    } catch (err) {
        console.warn('Could not load Firestore listings, keeping fallback cards:', err);
    }
}

document.addEventListener('DOMContentLoaded', loadLatestItems);