// Home page: "Latest Listings" with real listings from Firestore
// Synced with Discovery card template (badge, price, title + wishlist/share row, description, category • condition)

import './listings-data.js';

const grid = document.getElementById('LatestItemsGrid');
const COUNT = 6;
let latest = [];

const TEXT = {
    en: {
        buy: 'BUY',
        rent: 'RENT',
        service: 'SERVICE',
        notes: 'STUDY MATERIALS',
        free: 'FREE',
        freePrice: 'Free',
        perDay: ' / day',
        perWeek: ' / week',
        perHour: ' / hour',
        save: 'Add to wishlist',
        saved: 'Remove from wishlist',
        share: 'Share listing',
        shareText: 'Check out this listing on Ewha Market!',
        copied: 'Link copied!',
        copyPrompt: 'Copy this link:',
        paid: 'Paid',
        categories: {
            textbooks: 'Books',
            books: 'Books',
            study_notes: 'Lecture Notes',
            study: 'Lecture Notes',
            clothing: 'Clothes',
            fashion: 'Clothes',
            shoes: 'Shoes',
            accessories: 'Bags & Accessories',
            beauty: 'Beauty & Makeup',
            electronics: 'Electronics',
            dorm_essentials: 'Home & Living',
            furniture: 'Home & Living',
            hobbies: 'Toys & Hobbies',
            sports: 'Sports & Fitness',
            stationery: 'Stationery',
            'free-items': 'Free Items',
            other: 'Other',
            calculators: 'Calculators',
            cameras: 'Cameras & Electronics',
            study_equipment: 'Event Equipment',
            'event-equipment': 'Event Equipment',
            tutoring: 'Tutoring',
            language_exchange: 'Language Exchange',
            language: 'Language Exchange',
            translation: 'Translation',
            career: 'Career & Portfolio Help',
            study_partner: 'Study Groups',
            'study-groups': 'Study Groups',
            skill_sharing: 'Skill Sharing',
            'skill-sharing': 'Skill Sharing',
            'past-papers': 'Past Papers / Jokbo',
            'study-guides': 'Study Guides',
            'lab-supplies': 'Lab & Engineering Supplies'
        },
        conditions: {
            'New': 'New',
            'new': 'New',
            'Like New': 'Like New',
            'like-new': 'Like New',
            'Good': 'Good',
            'good': 'Good',
            'Fair': 'Used',
            'used': 'Used'
        }
    },
    ko: {
        buy: '중고거래',
        rent: '대여',
        service: '서비스',
        notes: '학습 자료',
        free: '무료',
        freePrice: '무료',
        perDay: ' / 일',
        perWeek: ' / 주',
        perHour: ' / 시간',
        save: '찜하기',
        saved: '찜 해제',
        share: '공유하기',
        shareText: '이화마켓에서 이 게시글을 확인해보세요!',
        copied: '링크가 복사되었습니다!',
        copyPrompt: '이 링크를 복사하세요:',
        paid: '유료',
        categories: {
            textbooks: '전공책 · 도서',
            books: '전공책 · 도서',
            study_notes: '강의 노트',
            study: '강의 노트',
            clothing: '의류',
            fashion: '의류',
            shoes: '신발',
            accessories: '가방 · 잡화',
            beauty: '뷰티 · 화장품',
            electronics: '전자기기',
            dorm_essentials: '생활용품',
            furniture: '생활용품',
            hobbies: '취미 · 완구',
            sports: '스포츠 · 운동',
            stationery: '문구류',
            'free-items': '무료 나눔',
            other: '기타',
            calculators: '계산기',
            cameras: '카메라 · 전자기기',
            study_equipment: '행사 · 학습 장비',
            'event-equipment': '행사 · 학습 장비',
            tutoring: '과외 · 튜터링',
            language_exchange: '언어 교환',
            language: '언어 교환',
            translation: '번역',
            career: '취업 · 포트폴리오',
            study_partner: '스터디 그룹',
            'study-groups': '스터디 그룹',
            skill_sharing: '재능 공유',
            'skill-sharing': '재능 공유',
            'past-papers': '족보 · 기출문제',
            'study-guides': '학습 가이드',
            'lab-supplies': '실험 · 공학 용품'
        },
        conditions: {
            'New': '새 상품',
            'new': '새 상품',
            'Like New': '새 상품급',
            'like-new': '새 상품급',
            'Good': '상태 좋음',
            'good': '상태 좋음',
            'Fair': '사용감 있음',
            'used': '사용감 있음'
        }
    }
};

function currentLang() {
    return document.documentElement.getAttribute('lang') === 'ko' ? 'ko' : 'en';
}

function badgeType(listing) {
    if (listing.category === 'study_notes') return 'notes';
    if (listing.listingType === 'rent' || listing.listingType === 'service') return listing.listingType;
    return 'buy';
}

function isFreeListing(listing) {
    return Boolean(listing.isFree || listing.priceUnit === 'free' || Number(listing.price || 0) === 0);
}

function priceText(listing, t) {
    if (isFreeListing(listing)) return t.freePrice;
    const units = { per_day: t.perDay, per_week: t.perWeek, per_hour: t.perHour };
    return '₩' + Number(listing.price || 0).toLocaleString('en-US') + (units[listing.priceUnit] || '');
}

function metaText(listing, t) {
    const type = badgeType(listing);
    const catKey = type === 'buy' && isFreeListing(listing) ? 'free-items' : (listing.category || 'other');
    const catLabel = t.categories[catKey] || listing.category || '';
    const parts = [catLabel];

    if (listing.condition && t.conditions[listing.condition]) {
        parts.push(t.conditions[listing.condition]);
    } else if (listing.condition) {
        parts.push(listing.condition);
    } else if (listing.subject) {
        parts.push(listing.subject);
    } else if (type === 'service') {
        parts.push(isFreeListing(listing) ? t.freePrice : t.paid);
    }

    return parts.filter(Boolean).join(' • ');
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function createCard(listing, t) {
    const type = badgeType(listing);
    const detailURL = 'item-detail.html?id=' + encodeURIComponent(listing.listingId);
    const imageSrc = listing.imageUrl || 'images/ewha.jpg';

    const card = el('article', 'item-card result-card-link');

    // IMAGE + BADGE
    const wrap = el('div', 'item-img-wrap');
    const imageLink = el('a', 'item-image-link');
    imageLink.href = detailURL;

    const img = el('img');
    img.src = imageSrc;
    img.alt = listing.title || '';
    img.loading = 'lazy';
    img.addEventListener('error', function () {
        if (!img.src.endsWith('/images/ewha.jpg')) img.src = 'images/ewha.jpg';
    }, { once: true });

    const badgeLabel = type === 'buy' && isFreeListing(listing) ? t.free : t[type];
    const badge = el('span', 'item-badge badge-' + type, badgeLabel);

    imageLink.append(img, badge);
    wrap.appendChild(imageLink);
    card.appendChild(wrap);

    // INFO
    const info = el('div', 'item-info');
    info.appendChild(el('div', 'item-price', priceText(listing, t)));

    // TITLE + QUICK ACTIONS (WISHLIST & SHARE)
    const titleRow = el('div', 'item-title-row');
    const titleLink = el('a', 'item-title-link');
    titleLink.href = detailURL;
    titleLink.appendChild(el('h3', 'item-title', listing.title || 'Untitled'));

    const actions = el('div', 'item-quick-actions');

    const wishlistBtn = el('button', 'item-action-btn wishlist-btn');
    wishlistBtn.type = 'button';
    wishlistBtn.dataset.favId = listing.listingId;
    wishlistBtn.dataset.favTitle = listing.title || '';
    wishlistBtn.dataset.favPrice = priceText(listing, t);
    wishlistBtn.dataset.favImage = imageSrc;
    wishlistBtn.dataset.favLink = detailURL;
    wishlistBtn.dataset.favLocation = listing.location || '';
    wishlistBtn.dataset.favCategory = listing.category || '';
    wishlistBtn.dataset.favCondition = listing.condition || '';
    wishlistBtn.dataset.favType = listing.listingType || '';
    wishlistBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
    `;

    function syncWishlistState() {
        let wishlist = [];
        try {
            wishlist = JSON.parse(localStorage.getItem('ewhaWishlist') || '[]');
        } catch (e) { }
        const saved = wishlist.includes(listing.listingId);
        wishlistBtn.classList.toggle('active', saved);
        const label = saved ? t.saved : t.save;
        wishlistBtn.title = label;
        wishlistBtn.setAttribute('aria-label', label);
        wishlistBtn.setAttribute('aria-pressed', String(saved));
    }

    syncWishlistState();

    wishlistBtn.addEventListener('click', function () {
        let wishlist = [];
        try {
            wishlist = JSON.parse(localStorage.getItem('ewhaWishlist') || '[]');
        } catch (e) { }

        if (wishlist.includes(listing.listingId)) {
            wishlist = wishlist.filter(id => id !== listing.listingId);
        } else {
            wishlist.push(listing.listingId);
        }
        try {
            localStorage.setItem('ewhaWishlist', JSON.stringify(wishlist));
        } catch (e) { }
        syncWishlistState();
    });

    const shareBtn = el('button', 'item-action-btn share-btn');
    shareBtn.type = 'button';
    shareBtn.title = t.share;
    shareBtn.setAttribute('aria-label', t.share);
    shareBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round" aria-hidden="true">
            <circle cx="18" cy="5" r="3"/>
            <circle cx="6" cy="12" r="3"/>
            <circle cx="18" cy="19" r="3"/>
            <line x1="8.7" y1="13.5" x2="15.3" y2="17.5"/>
            <line x1="15.3" y1="6.5" x2="8.7" y2="10.5"/>
        </svg>
    `;

    shareBtn.addEventListener('click', async function () {
        const shareURL = new URL(detailURL, window.location.href).href;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: listing.title || 'Ewha Market',
                    text: t.shareText,
                    url: shareURL
                });
            } else {
                await navigator.clipboard.writeText(shareURL);
                alert(t.copied);
            }
        } catch (error) {
            if (error.name !== 'AbortError') {
                window.prompt(t.copyPrompt, shareURL);
            }
        }
    });

    actions.append(wishlistBtn, shareBtn);
    titleRow.append(titleLink, actions);
    info.appendChild(titleRow);

    // DESCRIPTION
    info.appendChild(el('p', 'item-description', listing.description || ''));

    // FOOTER META (Category • Condition)
    info.appendChild(el('div', 'item-meta', metaText(listing, t)));

    card.appendChild(info);
    return card;
}

function render() {
    if (!grid || latest.length === 0) return;
    const t = TEXT[currentLang()];
    grid.replaceChildren(...latest.map(listing => createCard(listing, t)));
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

new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang']
});

loadLatest();