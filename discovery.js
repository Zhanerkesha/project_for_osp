import "./listings-data.js";
"use strict";

// =========================================
// EWHA MARKET - DISCOVERY JAVASCRIPT
// =========================================

(async function () {

    // =====================================
    // CATEGORIES PAGE
    // =====================================

    if (document.body.classList.contains("categories-page")) {

        if (window.lucide) {
            window.lucide.createIcons();
        }

        const params = new URLSearchParams(window.location.search);

        const categoryLinks = {
            books: "search.html?category=books",
            electronics: "search.html?type=buy&category=electronics",
            rent: "search.html?type=rent",
            notes: "search.html?type=notes",
            services: "search.html?type=services"
        };

        const category = params.get("cat");

        if (category && Object.hasOwn(categoryLinks, category)) {
            window.location.replace(categoryLinks[category]);
        }
    }

    // =====================================
    // SEARCH PAGE
    // =====================================

    const searchResults = document.getElementById("searchResults");

    if (!searchResults) return;

    // =====================================
    // LISTING DATA STRUCTURE
    // =====================================

    function createListing(
        id, title, type, category, condition,
        price, priceUnit, description, image,
        courseName = "", courseCode = "",
        subject = "", date = "2026-11-17"
    ) {
        return {
            id,
            title,
            type,
            category,
            condition,
            price,
            priceUnit,
            description,
            image,
            courseName,
            courseCode,
            subject,
            date
        };
    }

    // =====================================
    // SAMPLE LISTINGS
    // =====================================
    const demoListings = [

        // =================================
        // BUY & SELL - 17 LISTINGS
        // =================================

        createListing(
            "demo-1", "Used Desk Lamp",
            "buy", "furniture", "used",
            8000, "",
            "Affordable desk lamp for studying.",
            "images/desk-lamp.jpeg"
        ),

        createListing(
            "demo-2", "Wireless Headphones",
            "buy", "electronics", "good",
            15000, "",
            "Wireless headphones in good condition.",
            "images/headphones.jpeg"
        ),

        createListing(
            "demo-3", "Ewha University Hoodie",
            "buy", "fashion", "like-new",
            12000, "",
            "Comfortable Ewha hoodie, barely worn.",
            "images/hoodie.jpeg"
        ),

        createListing(
            "demo-4", "Mini Desk Fan",
            "buy", "electronics", "good",
            8000, "",
            "Compact desk fan for your study room.",
            "images/desk-fan.jpeg"
        ),

        createListing(
            "demo-18", "Cream Knit Cardigan",
            "buy", "fashion", "like-new",
            12000, "",
            "Soft cream cardigan for autumn.",
            "images/cream-cardigan.jpeg"
        ),

        createListing(
            "demo-19", "Oversized Denim Jacket",
            "buy", "fashion", "good",
            18000, "",
            "Casual oversized denim jacket.",
            "images/denim-jacket.jpeg"
        ),

        createListing(
            "demo-20", "Pleated Skirt",
            "buy", "fashion", "like-new",
            15000, "",
            "Comfortable pleated skirt for everyday wear.",
            "images/skirt-pleated.jpeg"
        ),

        createListing(
            "demo-21", "White Sneakers",
            "buy", "shoes", "good",
            20000, "",
            "Casual sneakers for everyday wear.",
            "images/white-sneakers.jpeg"
        ),

        createListing(
            "demo-22", "Canvas Tote Bag",
            "buy", "accessories", "like-new",
            5000, "",
            "Lightweight bag for university classes.",
            "images/canvas-tote.jpeg"
        ),

        createListing(
            "demo-23", "Makeup Organizer",
            "buy", "beauty", "like-new",
            10000, "",
            "Convenient organizer for makeup and beauty products.",
            "images/makeup-organizer.jpeg"
        ),

        createListing(
            "demo-24", "Grey Hoodie",
            "buy", "fashion", "good",
            10000, "",
            "Comfortable grey hoodie for campus life.",
            "images/grey-hoodie.jpg"
        ),

        createListing(
            "demo-25", "English Novel",
            "buy", "books", "good",
            5000, "",
            "Secondhand English reading book.",
            "images/english-novel.jpeg"
        ),

        createListing(
            "demo-26", "Board Game",
            "buy", "hobbies", "like-new",
            7000, "",
            "Fun board game to enjoy with friends.",
            "images/board-game.jpeg"
        ),

        createListing(
            "demo-27", "Yoga Mat",
            "buy", "sports", "good",
            10000, "",
            "Exercise mat for home workouts.",
            "images/yoga-mat.jpeg"
        ),

        createListing(
            "demo-28", "Stationery Set",
            "buy", "stationery", "new",
            4000, "",
            "Pens and stationery for classes.",
            "images/stationary-set.jpeg"
        ),

        createListing(
            "demo-29", "Free Folder Set",
            "buy", "free-items", "good",
            0, "",
            "Free folders for another Ewha student.",
            "images/folder-set.jpeg"
        ),

        createListing(
            "demo-30", "Compact Umbrella",
            "buy", "other", "new",
            5000, "",
            "Convenient umbrella for rainy days on campus.",
            "images/umbrella.jpeg"
        ),

        // =================================
        // RENT & LEND - 7 LISTINGS
        // =================================

        createListing(
            "demo-5", "Engineering Calculator",
            "rent", "calculators", "like-new",
            2000, "day",
            "Scientific calculator for engineering exams.",
            "images/engineering-calculator.jpeg",
            "Engineering Mathematics",
            "36341",
            "Mathematics"
        ),

        createListing(
            "demo-6", "Digital Camera",
            "rent", "cameras", "good",
            8000, "day",
            "Rent a digital camera for campus events.",
            "images/camera.jpeg"
        ),

        createListing(
            "demo-7", "Linear Algebra Textbook",
            "rent", "books", "good",
            3000, "day",
            "Borrow a textbook for your mathematics class.",
            "images/linear.jpeg",
            "Linear Algebra",
            "",
            "Mathematics"
        ),

        createListing(
            "demo-31", "Scientific Calculator",
            "rent", "calculators", "good",
            1500, "day",
            "Calculator available during exam season.",
            "images/calculator.jpeg"
        ),

        createListing(
            "demo-32", "Portable Projector",
            "rent", "cameras", "good",
            5000, "day",
            "Useful for group presentations.",
            "images/projector.jpeg"
        ),

        createListing(
            "demo-33", "Camera Tripod",
            "rent", "event-equipment", "good",
            4000, "day",
            "Tripod available for presentations and filming.",
            "images/tripod.jpeg"
        ),

        createListing(
            "demo-34", "Puzzle Set",
            "rent", "other", "good",
            1000, "day",
            "Borrow a puzzle set to enjoy with friends.",
            "images/puzzle-set.jpeg"
        ),

        // =================================
        // STUDENT SERVICES - 6 LISTINGS
        // =================================

        createListing(
            "demo-8", "Python Tutoring",
            "services", "tutoring", "",
            15000, "hour",
            "Beginner-friendly Python programming tutoring.",
            "images/python-tutoring.jpeg",
            "Python Programming",
            "38403",
            "Computer Science"
        ),

        createListing(
            "demo-9", "Java Programming Tutoring",
            "services", "tutoring", "",
            15000, "hour",
            "Learn Java programming and object-oriented concepts.",
            "images/java-tutoring.jpg",
            "Java Programming",
            "35914",
            "Computer Science"
        ),

        createListing(
            "demo-10", "Korean-English Language Exchange",
            "services", "language", "",
            0, "",
            "Practice Korean and English together.",
            "images/language-exchange.jpeg",
            "",
            "",
            "Languages"
        ),

        createListing(
            "demo-11", "Korean-English Translation",
            "services", "translation", "",
            5000, "",
            "Translation assistance for university students.",
            "images/language-exchange.jpeg",
            "",
            "",
            "Languages"
        ),

        createListing(
            "demo-12", "Resume and Portfolio Review",
            "services", "career", "",
            10000, "session",
            "Get feedback on your resume and portfolio.",
            "images/resume-portfolio.jpeg"
        ),

        createListing(
            "demo-35", "Computer Science Study Group",
            "services", "study-groups", "",
            0, "",
            "Find friends to study programming together.",
            "images/studygroup.jpg",
            "",
            "",
            "Computer Science"
        ),

        // =================================
        // STUDY MATERIALS - 7 LISTINGS
        // =================================

        createListing(
            "demo-13", "Computer Architecture Notes",
            "notes", "study", "good",
            5000, "",
            "Revision notes covering RISC-V and memory hierarchy.",
            "images/comp-architecture.jpeg",
            "Computer Architecture",
            "",
            "Computer Science"
        ),

        createListing(
            "demo-14", "Data Structures Notes",
            "notes", "study", "good",
            5000, "",
            "Notes on linked lists, trees, graphs and sorting.",
            "images/data-structure.jpeg",
            "Data Structures",
            "",
            "Computer Science"
        ),

        createListing(
            "demo-15", "Linear Algebra Notebook",
            "notes", "study", "good",
            4000, "",
            "Handwritten linear algebra revision notes.",
            "images/linear-algebra.jpg",
            "Linear Algebra",
            "",
            "Mathematics"
        ),

        createListing(
            "demo-16", "Calculus Textbook",
            "notes", "books", "good",
            12000, "",
            "University calculus textbook for mathematics students.",
            "images/Calculus_textbook.jpg",
            "Calculus",
            "",
            "Mathematics"
        ),

        createListing(
            "demo-17", "Mathematics Revision Guide",
            "notes", "study-guides", "good",
            5000, "",
            "Revision guide for university mathematics.",
            "images/revision-guide.jpeg",
            "Mathematics",
            "",
            "Mathematics"
        ),

        createListing(
            "demo-36", "Practice Exam Papers",
            "notes", "past-papers", "good",
            3000, "",
            "Practice exam materials authorized for sharing.",
            "images/practice-question.jpeg"
        ),

        createListing(
            "demo-37", "Engineering Breadboard",
            "notes", "lab-supplies", "good",
            8000, "",
            "Useful breadboard for engineering laboratory classes.",
            "images/breadboard.jpeg",
            "",
            "",
            "Engineering"
        )

    ];
    let listings = [];

    async function loadListings() {

        const data =
            await window.EwhaListings.store.getActiveListings();

        listings = data.map(item => {

            const categoryMap = {
                textbooks: "books",
                study_notes: "study",
                clothing: "fashion",
                dorm_essentials: "furniture",
                study_equipment: "event-equipment",
                language_exchange: "language",
                study_partner: "study-groups",
                skill_sharing: "skill-sharing"
            };

            const conditionMap = {
                "New": "new",
                "Like New": "like-new",
                "Good": "good",
                "Fair": "used"
            };

            const unitMap = {
                per_day: "day",
                per_week: "week",
                per_hour: "hour"
            };

            let type = item.listingType === "service"
                ? "services"
                : item.listingType;

            if (type === "buy" &&
                item.category === "study_notes") {
                type = "notes";
            }

            const price = item.isFree ||
                item.priceUnit === "free"
                ? 0
                : Number(item.price || 0);

            return {
                id: item.listingId,
                title: item.title || "Untitled",
                type: type,
                category: type === "buy" && price === 0
                    ? "free-items"
                    : categoryMap[item.category] || item.category,
                condition: conditionMap[item.condition] || "",
                price: price,
                priceUnit: unitMap[item.priceUnit] || "",
                description: item.description || "",
                image: item.imageUrl || "images/ewha.jpg",
                courseName: item.courseName || "",
                courseCode: item.courseCode || "",
                subject: item.subject || "",
                date: item.createdAt || 0,
                location: item.location || "",
                seller: item.ownerNickname || ""
            };
        });
    }

    // =====================================
    // CATEGORY OPTIONS
    // =====================================

    const categoriesByType = {

        buy: [
            ["fashion", "Clothes"],
            ["shoes", "Shoes"],
            ["accessories", "Bags & Accessories"],
            ["beauty", "Beauty & Makeup"],
            ["electronics", "Electronics"],
            ["furniture", "Home & Living"],
            ["books", "Books"],
            ["hobbies", "Toys & Hobbies"],
            ["sports", "Sports & Fitness"],
            ["stationery", "Stationery"],
            ["free-items", "Free Items"],
            ["other", "Other"]
        ],

        rent: [
            ["calculators", "Calculators"],
            ["cameras", "Cameras & Electronics"],
            ["books", "Books & Textbooks"],
            ["event-equipment", "Event Equipment"],
            ["other", "Other Rentals"]
        ],

        services: [
            ["tutoring", "Tutoring"],
            ["language", "Language Exchange"],
            ["translation", "Translation"],
            ["career", "Career & Portfolio Help"],
            ["study-groups", "Study Groups"],
            ["skill-sharing", "Skill Sharing"]
        ],

        notes: [
            ["study", "Lecture Notes"],
            ["books", "Course Textbooks"],
            ["past-papers", "Past Papers / Jokbo"],
            ["study-guides", "Study Guides"],
            ["lab-supplies", "Lab & Engineering Supplies"]
        ],

        free: [
            ["free-items", "Free Items"]
        ]

    };
    const badgeClasses = {
        buy: "badge-buy",
        rent: "badge-rent",
        services: "badge-service",
        notes: "badge-notes"
    };

    const typeLabels = {
        buy: "BUY",
        rent: "RENT",
        services: "SERVICE",
        notes: "STUDY MATERIALS"
    };

    const conditionLabels = {
        "new": "New",
        "like-new": "Like New",
        "good": "Good",
        "used": "Used"
    };

    // =====================================
    // HTML ELEMENTS
    // =====================================

    const searchForm =
        document.getElementById("searchForm");

    const searchInput =
        document.getElementById("searchInput");

    const listingType =
        document.getElementById("listingType");

    const categoryFilter =
        document.getElementById("categoryFilter");

    const conditionFilter =
        document.getElementById("conditionFilter");

    const minPrice =
        document.getElementById("minPrice");

    const maxPrice =
        document.getElementById("maxPrice");

    const courseSearch =
        document.getElementById("courseSearch");

    const paymentFilter =
        document.getElementById("paymentFilter");

    const sortFilter =
        document.getElementById("sortFilter");

    const applyButton =
        document.getElementById("applyFilters");

    const resetButton =
        document.getElementById("resetFilters");

    const resultCount =
        document.getElementById("resultCount");

    const emptyState =
        document.getElementById("emptyState");

    const filterError =
        document.getElementById("filterError");

    const conditionGroup =
        document.getElementById("conditionGroup");

    const paymentGroup =
        document.getElementById("paymentGroup");

    const moreFilters =
        document.querySelector(".more-filters");

    // =====================================
    // HELPER FUNCTIONS
    // =====================================

    function normalize(value) {

        return String(value || "")
            .toLowerCase()
            .trim();

    }

    function formatPrice(listing) {

        if (listing.price === 0) {
            return "Free";
        }

        let price = "\u20A9" +
            listing.price.toLocaleString("en-US");

        if (listing.priceUnit) {
            price += " / " + listing.priceUnit;
        }

        return price;
    }

    function getCategoryLabel(listing) {

        const categories =
            categoriesByType[listing.type] || [];

        const match = categories.find(
            category => category[0] === listing.category
        );

        return match ? match[1] : listing.category;
    }

    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    // =====================================
    // UPDATE CATEGORY DROPDOWN
    // =====================================

    function updateCategoryOptions() {

        const selectedType = listingType.value;

        const previousCategory = categoryFilter.value;

        categoryFilter.replaceChildren();

        categoryFilter.add(
            new Option("All Categories", "all")
        );

        let availableCategories = [];

        if (selectedType === "all") {

            const uniqueCategories = new Map();

            Object.values(categoriesByType).forEach(group => {

                group.forEach(([value, label]) => {

                    if (!uniqueCategories.has(value)) {

                        uniqueCategories.set(value, label);

                    }

                });

            });

            availableCategories =
                Array.from(uniqueCategories.entries());

        } else {

            availableCategories =
                categoriesByType[selectedType] || [];

        }

        availableCategories.forEach(([value, label]) => {

            categoryFilter.add(
                new Option(label, value)
            );

        });

        const exists = Array.from(categoryFilter.options)
            .some(option => option.value === previousCategory);

        categoryFilter.value =
            exists ? previousCategory : "all";
    }

    // =====================================
    // SHOW RELEVANT FILTERS
    // =====================================

    function updateFilterVisibility() {

        const type = listingType.value;

        const showCondition = type !== "services";

        const showPayment =
            type === "services" || type === "all";

        conditionGroup.classList.toggle(
            "hidden",
            !showCondition
        );

        paymentGroup.classList.toggle(
            "hidden",
            !showPayment
        );

        if (!showCondition) {

            conditionFilter.value = "all";

        }

        if (!showPayment) {

            paymentFilter.value = "all";

        }
    }

    // =====================================
    // CREATE LISTING CARD
    // =====================================

    function createListingCard(listing) {

        const card = createElement(
            "article",
            "item-card result-card-link"
        );

        const detailURL = "item-detail.html?id=" +
            encodeURIComponent(listing.id);

        // IMAGE

        const imageWrapper = createElement(
            "div",
            "item-img-wrap"
        );

        const image = document.createElement("img");

        image.alt = listing.title;

        image.loading = "lazy";

        // FALLBACK IMAGE
        // Prevent broken images from appearing.

        image.addEventListener("error", function () {

            const fallbackImages = {

                buy: "images/cat-electronics.jpg",

                rent: "images/cat-rent.jpg",

                services: "images/cat-services.jpg",

                notes: "images/cat-notes.jpg"

            };

            const fallback = fallbackImages[listing.type];

            if (image.dataset.fallbackUsed) {

                image.remove();

                imageWrapper.style.minHeight = "165px";

                return;

            }

            image.dataset.fallbackUsed = "true";

            image.alt = "Category illustration for " + listing.title;

            image.src = fallback;

        });

        image.src = listing.image;

        // LISTING BADGE

        const badge = createElement(
            "span",
            "item-badge " + badgeClasses[listing.type],
            listing.type === "buy" && listing.price === 0
                ? "FREE"
                : typeLabels[listing.type]
        );

        const imageLink = createElement(
            "a",
            "item-image-link"
        );

        imageLink.href = detailURL;

        imageLink.append(image, badge);

        imageWrapper.appendChild(imageLink);

        // LISTING INFORMATION

        const info = createElement(
            "div",
            "item-info"
        );

        const price = createElement(
            "div",
            "item-price",
            formatPrice(listing)
        );

        const title = createElement(
            "h3",
            "item-title",
            listing.title
        );

        const description = createElement(
            "p",
            "item-description",
            listing.description
        );

        // LISTING TITLE AND ACTION BUTTONS

        const titleRow = createElement(
            "div",
            "item-title-row"
        );

        const titleLink = createElement(
            "a",
            "item-title-link"
        );

        titleLink.href = detailURL;
        titleLink.appendChild(title);

        const actions = createElement(
            "div",
            "item-quick-actions"
        );

        // WISHLIST BUTTON

        const wishlistButton = createElement(
            "button",
            "item-action-btn wishlist-btn"
        );

        wishlistButton.type = "button";

        wishlistButton.innerHTML = `
           <svg xmlns="http://www.w3.org/2000/svg"
               width="18" height="18"
               viewBox="0 0 24 24"
               fill="none"
               stroke="currentColor"
               stroke-width="2"
               stroke-linecap="round"
               stroke-linejoin="round"
               aria-hidden="true">
               <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12
               5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78
               7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0
               0-7.78z"/>
           </svg>
        `;


        function updateWishlistButton() {

            const wishlist = JSON.parse(
                localStorage.getItem("ewhaWishlist") || "[]"
            );

            const saved = wishlist.includes(listing.id);

            wishlistButton.classList.toggle("active", saved);

            wishlistButton.title = saved
                ? "Remove from wishlist"
                : "Add to wishlist";

            wishlistButton.setAttribute(
                "aria-label", wishlistButton.title
            );

            wishlistButton.setAttribute(
                "aria-pressed", String(saved)
            );
        }

        updateWishlistButton();

        wishlistButton.addEventListener("click", function () {

            let wishlist = JSON.parse(
                localStorage.getItem("ewhaWishlist") || "[]"
            );

            if (wishlist.includes(listing.id)) {

                wishlist = wishlist.filter(
                    id => id !== listing.id
                );

            } else {

                wishlist.push(listing.id);

            }

            localStorage.setItem(
                "ewhaWishlist",
                JSON.stringify(wishlist)
            );

            updateWishlistButton();
        });

        // SHARE BUTTON

        const shareButton = createElement(
            "button",
            "item-action-btn share-btn"
        );

        shareButton.type = "button";
        shareButton.title = "Share listing";
        shareButton.setAttribute("aria-label", "Share listing");

        shareButton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg"
        width="18" height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true">
        <circle cx="18" cy="5" r="3"/>
        <circle cx="6" cy="12" r="3"/>
        <circle cx="18" cy="19" r="3"/>
        <line x1="8.7" y1="13.5" x2="15.3" y2="17.5"/>
        <line x1="15.3" y1="6.5" x2="8.7" y2="10.5"/>
    </svg>
`;

        shareButton.addEventListener("click", async function () {

            const shareURL = new URL(
                detailURL,
                window.location.href
            ).href;

            try {

                if (navigator.share) {

                    await navigator.share({
                        title: listing.title,
                        text: "Check out this listing on Ewha Market!",
                        url: shareURL
                    });

                } else {

                    await navigator.clipboard.writeText(shareURL);

                    alert("Link copied!");

                }

            } catch (error) {

                if (error.name !== "AbortError") {
                    window.prompt("Copy this link:", shareURL);
                }

            }

        });

        actions.append(wishlistButton, shareButton);

        titleRow.append(titleLink, actions);

        info.append(price, titleRow, description);

        // COURSE INFORMATION

        if (listing.courseName || listing.courseCode) {

            const courseText = [

                listing.courseName,

                listing.courseCode

            ].filter(Boolean).join(" \u2022 ");

            const course = createElement(
                "p",
                "item-course",
                courseText
            );

            info.appendChild(course);

        }

        // CATEGORY AND CONDITION

        const metaParts = [
            getCategoryLabel(listing)
        ];

        if (listing.condition) {

            metaParts.push(
                conditionLabels[listing.condition] ||
                listing.condition
            );

        } else if (listing.subject) {

            metaParts.push(listing.subject);

        } else if (listing.type === "services") {

            metaParts.push(
                listing.price === 0 ? "Free" : "Paid"
            );

        }

        const meta = createElement(
            "div",
            "item-meta",
            metaParts.join(" \u2022 ")
        );

        info.appendChild(meta);

        card.append(imageWrapper, info);

        return card;
    }

    // =====================================
    // RENDER SEARCH RESULTS
    // =====================================

    function renderResults(results) {
        results.forEach(listing => {

            const card = createListingCard(listing);

            searchResults.appendChild(card);

        });

        // Render Lucide icons
        if (window.lucide) {
            window.lucide.createIcons();
        }

        searchResults.innerHTML = "";

        resultCount.textContent =
            results.length +
            (results.length === 1
                ? " listing found"
                : " listings found");

        if (results.length === 0) {

            emptyState.classList.remove("hidden");
            searchResults.classList.add("hidden");

            return;
        }

        emptyState.classList.add("hidden");

        searchResults.classList.remove("hidden");

        searchResults.style.display = "grid";

        results.forEach(listing => {

            const card = createListingCard(listing);

            searchResults.appendChild(card);

        });
    }

    // =====================================
    // KEYWORD SEARCH
    // =====================================

    function matchesKeyword(listing, keyword) {

        if (!keyword) return true;

        const searchableText = normalize([

            listing.title,

            listing.description,

            listing.type,

            typeLabels[listing.type],

            listing.category,

            getCategoryLabel(listing),

            listing.condition,

            conditionLabels[listing.condition],

            listing.courseName,

            listing.courseCode,

            listing.subject,

            listing.price === 0 ? "free" : "paid"

        ].filter(Boolean).join(" "));

        const words = normalize(keyword).split(/\s+/);

        return words.every(
            word => searchableText.includes(word)
        );
    }

    // =====================================
    // COURSE SEARCH
    // =====================================

    function matchesCourse(listing, keyword) {

        if (!keyword) return true;

        const courseText = normalize([

            listing.courseName,

            listing.courseCode,

            listing.subject

        ].join(" "));

        return normalize(keyword)
            .split(/\s+/)
            .every(word => courseText.includes(word));
    }

    // =====================================
    // PRICE VALIDATION
    // =====================================

    function showFilterError(message) {

        filterError.textContent = message;

        filterError.classList.remove("hidden");

    }

    function clearFilterError() {

        filterError.textContent = "";

        filterError.classList.add("hidden");

    }

    function validatePrice(minimum, maximum) {

        clearFilterError();

        if (
            minPrice.validity.badInput ||
            maxPrice.validity.badInput ||
            Number.isNaN(minimum) ||
            Number.isNaN(maximum)
        ) {

            showFilterError(
                "Please enter a valid price."
            );

            return false;

        }

        if (minimum < 0 || maximum < 0) {

            showFilterError(
                "Price cannot be negative."
            );

            return false;

        }

        if (minimum > maximum) {

            showFilterError(
                "Minimum price cannot be greater than maximum price."
            );

            return false;

        }

        return true;
    }

    // =====================================
    // SORTING
    // =====================================

    function sortListings(results) {

        const sorted = [...results];

        switch (sortFilter.value) {

            case "price-low":

                sorted.sort(
                    (a, b) => a.price - b.price
                );

                break;

            case "price-high":

                sorted.sort(
                    (a, b) => b.price - a.price
                );

                break;

            case "name":

                sorted.sort(
                    (a, b) => a.title.localeCompare(b.title)
                );

                break;

            case "newest":

            default:

                sorted.sort(
                    (a, b) =>
                        new Date(b.date) - new Date(a.date)
                );

                break;
        }

        return sorted;
    }

    // =====================================
    // APPLY SEARCH AND FILTERS
    // =====================================

    function applyFilters() {

        const keyword =
            normalize(searchInput.value);

        const type =
            listingType.value;

        const category =
            categoryFilter.value;

        const condition =
            conditionFilter.value;

        const course =
            normalize(courseSearch.value);

        const payment =
            paymentFilter.value;

        const minimum = minPrice.value === ""
            ? 0
            : Number(minPrice.value);

        const maximum = maxPrice.value === ""
            ? Infinity
            : Number(maxPrice.value);

        if (!validatePrice(minimum, maximum)) {

            return;

        }

        const filtered = listings.filter(listing => {

            // KEYWORD

            if (!matchesKeyword(listing, keyword)) {

                return false;

            }

            // LISTING TYPE

            if (type === "free") {

                if (
                    listing.type !== "buy" ||
                    listing.price !== 0
                ) {
                    return false;
                }

            } else if (
                type !== "all" &&
                listing.type !== type
            ) {

                return false;

            }

            // CATEGORY

            if (
                category !== "all" &&
                listing.category !== category
            ) {

                return false;

            }

            // CONDITION

            if (
                condition !== "all" &&
                listing.condition !== condition
            ) {

                return false;

            }

            // PRICE RANGE

            if (
                listing.price < minimum ||
                listing.price > maximum
            ) {

                return false;

            }

            // COURSE NAME / CODE / SUBJECT

            if (!matchesCourse(listing, course)) {

                return false;

            }

            // SERVICE PAYMENT

            if (payment !== "all") {

                if (listing.type !== "services") {

                    return false;

                }

                if (
                    payment === "free" &&
                    listing.price !== 0
                ) {

                    return false;

                }

                if (
                    payment === "paid" &&
                    listing.price === 0
                ) {

                    return false;

                }

            }

            return true;

        });

        renderResults(
            sortListings(filtered)
        );

        updateURL();
    }

    // =====================================
    // SAVE FILTERS IN URL
    // =====================================

    function updateURL() {

        const params = new URLSearchParams();

        if (searchInput.value.trim()) {

            params.set(
                "q",
                searchInput.value.trim()
            );

        }

        if (listingType.value !== "all") {

            params.set(
                "type",
                listingType.value
            );

        }

        if (categoryFilter.value !== "all") {

            params.set(
                "category",
                categoryFilter.value
            );

        }

        if (conditionFilter.value !== "all") {

            params.set(
                "condition",
                conditionFilter.value
            );

        }

        if (minPrice.value !== "") {

            params.set(
                "min",
                minPrice.value
            );

        }

        if (maxPrice.value !== "") {

            params.set(
                "max",
                maxPrice.value
            );

        }

        if (courseSearch.value.trim()) {

            params.set(
                "course",
                courseSearch.value.trim()
            );

        }

        if (paymentFilter.value !== "all") {

            params.set(
                "payment",
                paymentFilter.value
            );

        }

        if (sortFilter.value !== "newest") {

            params.set(
                "sort",
                sortFilter.value
            );

        }

        const query = params.toString();

        const newURL = window.location.pathname +
            (query ? "?" + query : "") +
            window.location.hash;

        window.history.replaceState(
            null,
            "",
            newURL
        );
    }

    // =====================================
    // READ FILTERS FROM URL
    // =====================================

    function setSelectValue(select, value) {

        if (!value) return;

        const exists = Array.from(select.options)
            .some(option => option.value === value);

        if (exists) {

            select.value = value;

        }
    }

    function loadURLFilters() {

        const params = new URLSearchParams(
            window.location.search
        );

        searchInput.value =
            params.get("q") || "";

        let type =
            params.get("type") || "all";

        if (type === "service") {

            type = "services";

        }

        setSelectValue(
            listingType,
            type
        );

        updateCategoryOptions();

        updateFilterVisibility();

        setSelectValue(
            categoryFilter,
            params.get("category") || params.get("cat")
        );

        setSelectValue(
            conditionFilter,
            params.get("condition")
        );

        setSelectValue(
            paymentFilter,
            params.get("payment")
        );

        setSelectValue(
            sortFilter,
            params.get("sort")
        );

        minPrice.value =
            params.get("min") || "";

        maxPrice.value =
            params.get("max") || "";

        courseSearch.value =
            params.get("course") || "";

        updateFilterVisibility();

        if (
            courseSearch.value ||
            conditionFilter.value !== "all" ||
            paymentFilter.value !== "all"
        ) {

            if (moreFilters) {

                moreFilters.open = true;

            }

        }
    }

    // =====================================
    // RESET FILTERS
    // =====================================

    function resetFilters() {

        searchInput.value = "";

        listingType.value = "all";

        updateCategoryOptions();

        categoryFilter.value = "all";

        conditionFilter.value = "all";

        minPrice.value = "";

        maxPrice.value = "";

        courseSearch.value = "";

        paymentFilter.value = "all";

        sortFilter.value = "newest";

        if (moreFilters) {

            moreFilters.open = false;

        }

        clearFilterError();

        updateFilterVisibility();

        applyFilters();
    }

    // =====================================
    // EVENT LISTENERS
    // =====================================

    // Search when submitting the search form

    searchForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            applyFilters();

        }
    );


    // Update category options without applying filters

    listingType.addEventListener(
        "change",
        function () {

            updateCategoryOptions();

            updateFilterVisibility();

        }
    );


    // Apply filters when clicking Apply

    applyButton.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            applyFilters();

        }
    );


    // Reset all filters and display all listings

    resetButton.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            resetFilters();

        }
    );


    // Apply filters when pressing Enter

    [
        searchInput,
        listingType,
        categoryFilter,
        conditionFilter,
        paymentFilter,
        sortFilter,
        courseSearch,
        minPrice,
        maxPrice

    ].forEach(element => {

        element.addEventListener(
            "keydown",
            function (event) {

                if (event.key === "Enter") {

                    event.preventDefault();

                    applyFilters();

                }

            }
        );

    });

    // =====================================
    // INITIALIZE SEARCH PAGE
    // =====================================

    try {

        await loadListings();

        loadURLFilters();

        applyFilters();

    } catch (error) {

        console.error("Failed to load listings:", error);

        searchResults.replaceChildren();

        resultCount.textContent = "Unable to load listings";

        showFilterError(
            "Could not load listings. Please refresh the page."
        );
    }

})();

// =========================================
// END OF DISCOVERY JAVASCRIPT
// ===================