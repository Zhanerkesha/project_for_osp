// Ewha Market - Messages page logic (messages.html)
// Owner: Zhansaya
//
// This file only handles the page: the list, the bubbles, clicks and typing.
// Everything about the database and login is in messages-data.js.
// All words come from messages-i18n.js (EN / KO) through t("key").
//
// Two kinds of conversations are shown in ONE list:
//   - "listing": started from a listing (Contact Seller). Depends on the Buying / Selling tab.
//   - "direct":  a person I added by email. Shown in both tabs.
// Messages are a SAMPLE: typed messages appear on the page but are not saved.

import {
    onUserChanged,
    getListing,
    getOrCreateChat,
    watchMyChats,
    findUserByEmail,
    addContact,
    watchMyContacts,
    watchListing,
    getProfilePhoto,
    saveMyLookup
} from "./messages-data.js";

import { watchMeetingPoint } from "./meeting-map.js";

// ---------- 1. Page elements ----------
const tabs = document.querySelectorAll(".chat-tab");
const layout = document.getElementById("chatLayout");
const statusBox = document.getElementById("chatStatus");
const searchInput = document.getElementById("chatSearch");
const listEl = document.getElementById("chatList");
const listEmpty = document.getElementById("chatListEmpty");
const placeholder = document.getElementById("chatPlaceholder");
const activeBox = document.getElementById("chatActive");
const backButton = document.getElementById("chatBack");
const userAvatar = document.getElementById("chatUserAvatar");
const userName = document.getElementById("chatUserName");
const userLink = document.getElementById("chatUserLink");
const userRole = document.getElementById("chatUserRole");
const itemsBox = document.getElementById("chatItems");
const messagesEl = document.getElementById("chatMessages");
const form = document.getElementById("chatForm");
const input = document.getElementById("chatInput");

// "Add by email"
const addToggle = document.getElementById("chatAddToggle");
const addForm = document.getElementById("chatAddForm");
const addEmail = document.getElementById("chatAddEmail");
const addSubmit = document.getElementById("chatAddSubmit");
const addCancel = document.getElementById("chatAddCancel");
const addMessage = document.getElementById("chatAddMessage");

// ---------- 2. State ----------
let me = null;               // { uid, nickname, email } of the logged-in user
let currentRole = "buyer";   // "buyer" = Buying tab, "seller" = Selling tab
let listingChats = [];       // listing chats of the current tab (from Firestore)
let contacts = [];           // people I added by email (from Firestore)
let conversations = [];      // both lists together, newest first (what the list shows)
let openId = null;           // the conversation shown on the right
let pendingOpenId = null;    // open this one as soon as it appears in the list
let stopChats = null;        // stops the listing chats listener
let stopContacts = null;     // stops the contacts listener
// Unread messages per tab -> the red number on Buying / Selling.
// SAMPLE: messages aren't saved yet, so this is a made-up number (1 on Selling).
const unreadCounts = { buyer: 0, seller: 1 };

// Items in chats: is each listing still available? (live, from listings/)
const listingInfo = {};      // listingId -> { exists, status, imageUrl }
const listingWatchers = {};  // listingId -> stop function

// Profile photos (publicProfiles/{uid}.photoURL), loaded once per person
const photos = {};           // uid -> photo URL ("" = no photo)
const photoRequests = {};    // uid -> true once we asked

// The status box and the add-form message remember their KEY (not the text),
// so they can be re-translated when the language changes.
let statusKey = "";
let addMessageKey = "";
let addMessageType = "info";

// Messages typed on this page: { conversationId: [ {mine, text, time}, ... ] }
// Only in memory -> they disappear after a refresh (sample chat).
const typedMessages = {};

// The sample bubbles use times relative to when the page was opened.
const PAGE_OPENED_AT = Date.now();

// ---------- 3. Helpers ----------
// Translation: t("chat.send") -> "Send" or "보내기"
function t(key, params) {
    return window.EwhaI18n ? window.EwhaI18n.t(key, params) : key;
}

// Date/time format follows the language: "3:38 PM" (en-US) or "오후 3:38" (ko-KR)
function locale() {
    const lang = window.EwhaI18n ? window.EwhaI18n.currentLang() : "en";
    return lang === "ko" ? "ko-KR" : "en-US";
}

function showStatus(key) {
    statusKey = key || "";
    statusBox.textContent = statusKey ? t(statusKey) : "";
    statusBox.hidden = !statusKey;
}

// id = a conversation id ("person_...") OR one of its listing chat ids (from Contact Seller)
function findConversation(id) {
    if (!id) return undefined;
    return conversations.find((c) => c.id === id || c.chatIds.includes(id));
}

// Sold / rented ("completed" from My Listings) or deleted -> the item leaves the chat header.
const DONE_STATUSES = ["completed", "sold", "rented"];

function isListingGone(listingId) {
    const info = listingInfo[listingId];
    if (!info) return false;          // not loaded yet -> keep showing it
    return !info.exists || DONE_STATUSES.includes(info.status);
}

// In a listing chat: the person I'm talking to (not me).
// roleKey (not the word) -> translated when drawn.
function otherPerson(chat) {
    if (chat.buyerId === me.uid) {
        return { uid: chat.sellerId, name: chat.sellerNickname, roleKey: "chat.role.seller" };
    }
    return { uid: chat.buyerId, name: chat.buyerNickname, roleKey: "chat.role.buyer" };
}

function firstLetter(name) {
    return (name || "?").charAt(0).toUpperCase();
}

function formatPrice(chat) {
    if (chat.listingIsFree) return t("chat.free");
    return "₩" + Number(chat.listingPrice || 0).toLocaleString("ko-KR");
}

// Works for Firestore Timestamps AND normal JS Dates.
function toDate(time) {
    if (!time) return new Date();
    return typeof time.toDate === "function" ? time.toDate() : time;
}

function formatListTime(time) {
    const date = toDate(time);
    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    if (date.getTime() >= startOfToday) {
        return date.toLocaleTimeString(locale(), { hour: "numeric", minute: "2-digit" });
    }
    if (date.getTime() >= startOfToday - dayMs) return t("chat.yesterday");
    if (date.getTime() >= startOfToday - 6 * dayMs) {
        return date.toLocaleDateString(locale(), { weekday: "short" });
    }
    return (date.getMonth() + 1) + "/" + date.getDate();
}

function formatBubbleTime(time) {
    return toDate(time).toLocaleTimeString(locale(), { hour: "numeric", minute: "2-digit" });
}

// Creates an element with a class and (optional) text.
// textContent, never innerHTML, for anything a user typed.
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

// ---------- 4. One conversation per PERSON ----------
// All listing chats with the same person (+ that person, if I added them by email)
// are shown as ONE conversation. Its items = the listings that are still available.
function toItem(chat) {
    const live = listingInfo[chat.listingId];
    return {
        chatId: chat.chatId,
        listingId: chat.listingId,
        title: chat.listingTitle,
        price: formatPrice(chat),
        imageUrl: chat.listingImageUrl || (live && live.imageUrl) || ""
    };
}

function buildConversations() {
    const byPerson = {};   // uid -> { uid, name, roleKey, chats: [], contact }

    function person(uid, name) {
        if (!byPerson[uid]) byPerson[uid] = { uid, name, roleKey: "", chats: [], contact: null };
        return byPerson[uid];
    }

    // listingChats are newest first (Firestore orderBy), so items keep that order
    listingChats.forEach((chat) => {
        const other = otherPerson(chat);
        const p = person(other.uid, other.name);
        p.chats.push(chat);
        p.roleKey = other.roleKey;
    });
    contacts.forEach((contact) => {
        person(contact.uid, contact.nickname).contact = contact;
    });

    return Object.values(byPerson).map(toConversation);
}

function toConversation(p) {
    const hasListing = p.chats.length > 0;
    const items = p.chats.filter((chat) => !isListingGone(chat.listingId)).map(toItem);
    const info = hasListing ? t(p.roleKey) : p.contact.email;

    // newest activity = newest chat message or when I added them
    const times = p.chats.map((chat) => toDate(chat.lastMessageAt).getTime());
    if (p.contact) times.push(toDate(p.contact.addedAt).getTime());

    return {
        id: "person_" + p.uid,
        type: hasListing ? "listing" : "direct",
        uid: p.uid,
        name: p.name,
        chatIds: p.chats.map((chat) => chat.chatId),
        // the meeting point is saved on the newest listing chat (direct-only: memory only)
        meetChatId: hasListing ? p.chats[0].chatId : null,
        isContact: !!p.contact,
        items: items,
        // list preview: names of ALL items ("..." in CSS when too long)
        subtitle: items.length ? items.map((item) => item.title).join(", ") : info,
        headerInfo: info,
        time: new Date(Math.max(...times))
    };
}

// Called whenever listingChats, contacts, listings or the language change.
function rebuildConversations() {
    conversations = buildConversations()
        .sort((a, b) => b.time.getTime() - a.time.getTime());

    syncListingWatchers();
    loadPhotos();
    renderChatList();

    // Open a conversation we were waiting for (new contact / Contact Seller)
    if (pendingOpenId && findConversation(pendingOpenId)) {
        openChat(pendingOpenId);
        pendingOpenId = null;
    }

    // Keep the header up to date (nickname changed, item sold, ...)
    const open = findConversation(openId);
    if (open) {
        fillHeader(open);
    } else if (openId) {
        closeChat();               // this person has no chats here any more
    }
}

// One live listener per listing in my chats; stop the ones not needed any more.
function syncListingWatchers() {
    const needed = new Set(listingChats.map((chat) => chat.listingId));

    needed.forEach((listingId) => {
        if (listingWatchers[listingId]) return;
        listingWatchers[listingId] = watchListing(listingId, (info) => {
            listingInfo[listingId] = info;
            rebuildConversations();
        });
    });

    Object.keys(listingWatchers).forEach((listingId) => {
        if (needed.has(listingId)) return;
        listingWatchers[listingId]();
        delete listingWatchers[listingId];
    });
}

function stopAllListingWatchers() {
    Object.keys(listingWatchers).forEach((listingId) => {
        listingWatchers[listingId]();
        delete listingWatchers[listingId];
    });
}

// ---------- 4b. Profile photos ----------
function loadPhotos() {
    conversations.forEach((c) => {
        if (!c.uid || photoRequests[c.uid]) return;
        photoRequests[c.uid] = true;

        getProfilePhoto(c.uid)
            .then((url) => { photos[c.uid] = url; })
            .catch((err) => {
                console.warn("Could not load profile photo:", err);
                photos[c.uid] = "";
            })
            .finally(() => {
                if (!photos[c.uid]) return;          // no photo -> the letter stays
                renderChatList();
                const open = findConversation(openId);
                if (open) fillHeader(open);
            });
    });
}

// Photo if there is one, otherwise the first letter (same as student.html)
function paintAvatar(avatarEl, conversation) {
    const letter = firstLetter(conversation.name);
    avatarEl.className = conversation.type === "direct" ? "chat-avatar is-direct" : "chat-avatar";
    avatarEl.textContent = letter;

    const url = photos[conversation.uid];
    if (!url) return;
    const image = el("img");
    image.src = url;
    image.alt = "";
    image.addEventListener("error", () => { avatarEl.textContent = letter; }, { once: true });
    avatarEl.replaceChildren(image);
}

// ---------- 5. Sample messages ----------
// Same short conversation for everyone, with the other person's nickname.
function sampleMessages(conversation) {
    const minute = 60 * 1000;
    return [
        { mine: false, text: "Hi! 👋", time: new Date(PAGE_OPENED_AT - 30 * minute) },
        { mine: true, text: "Hi " + conversation.name + "! How can I help you?", time: new Date(PAGE_OPENED_AT - 28 * minute) },
        { mine: false, text: "Can we meet at ECC tomorrow?", time: new Date(PAGE_OPENED_AT - 25 * minute) },
        { mine: true, text: "Sure, see you at 3 PM!", time: new Date(PAGE_OPENED_AT - 20 * minute) }
    ];
}

function allMessages(conversation) {
    return sampleMessages(conversation).concat(typedMessages[conversation.id] || []);
}

function lastMessage(conversation) {
    const messages = allMessages(conversation);
    return messages[messages.length - 1];
}

// ---------- 6. Left side: conversation list ----------
function renderChatList() {
    const term = searchInput.value.trim().toLowerCase();

    const visible = conversations.filter((c) =>
        (c.name + " " + c.subtitle).toLowerCase().includes(term)
    );

    listEl.replaceChildren();
    listEmpty.hidden = visible.length > 0;
    visible.forEach((c) => listEl.appendChild(buildChatItem(c)));
}

function buildChatItem(conversation) {
    const li = el("li");
    const button = el("button", "chat-list-item");
    button.type = "button";
    if (conversation.id === openId) button.classList.add("is-active");

    // Photo or first letter. Direct-only chats get a light avatar, so they're easy to tell apart
    const avatar = el("div");
    paintAvatar(avatar, conversation);

    const body = el("div", "chat-list-body");
    const top = el("div", "chat-list-top");
    top.append(
        el("span", "chat-list-name", conversation.name),
        el("span", "chat-list-time", formatListTime(conversation.time))
    );
    const subtitle = el("p", "chat-list-listing", conversation.subtitle);
    const preview = el("p", "chat-list-preview", previewText(lastMessage(conversation)));
    body.append(top, subtitle, preview);

    button.append(avatar, body);
    button.addEventListener("click", () => openChat(conversation.id));
    li.appendChild(button);
    return li;
}

// ---------- 7. Listen to Firestore ----------
function startWatchingChats() {
    if (stopChats) stopChats();
    stopChats = watchMyChats(me.uid, currentRole, (list) => {
        listingChats = list;
        rebuildConversations();
    }, (err) => {
        console.error(err);
        showStatus("chat.status.loadChats");
    });
}

function startWatchingContacts() {
    if (stopContacts) stopContacts();
    stopContacts = watchMyContacts(me.uid, (list) => {
        contacts = list;
        rebuildConversations();
    }, (err) => {
        console.error(err);
        showStatus("chat.status.loadContacts");
    });
}

// ---------- 8. Tabs + search + back button ----------
tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        if (tab.dataset.role === currentRole) return;
        currentRole = tab.dataset.role;
        tabs.forEach((t) => t.classList.toggle("is-active", t === tab));

        // Listing chats belong to one tab -> close. Someone I added by email is in both tabs -> keep open.
        const open = findConversation(openId);
        if (open && !open.isContact) closeChat();

        startWatchingChats();
    });
});

// Red number on each tab (hidden when 0)
function renderTabBadges() {
    tabs.forEach((tab) => {
        const badge = tab.querySelector(".chat-tab-badge");
        const count = unreadCounts[tab.dataset.role] || 0;

        badge.hidden = count === 0;
        badge.textContent = count > 99 ? "99+" : String(count);

        // screen readers: "Selling, 1 unread" (the badge itself is aria-hidden)
        const label = t(tab.dataset.role === "seller" ? "chat.tab.selling" : "chat.tab.buying");
        if (count) {
            tab.setAttribute("aria-label", label + ", " + t("chat.tab.unread", { count }));
        } else {
            tab.removeAttribute("aria-label");
        }
    });
}

renderTabBadges();

searchInput.addEventListener("input", renderChatList);

// Phone: "←" goes back to the conversation list
backButton.addEventListener("click", closeChat);

// ---------- 9. Right side: open / close ----------
function openChat(id) {
    clearPending();
    const conversation = findConversation(id);
    if (!conversation) return;

    openId = conversation.id;        // id may have been a listing chat id
    placeholder.hidden = true;
    activeBox.hidden = false;
    layout.classList.add("is-chat-open");      // phone: show only the chat
    fillHeader(conversation);
    renderChatList();          // move the green highlight
    renderMessages();
    // Opening a chat = I read this tab's new messages (sample)
    if (unreadCounts[currentRole]) {
        unreadCounts[currentRole] = 0;
        renderTabBadges();
    }
    watchMeetingPoint(conversation.meetChatId || conversation.id, !!conversation.meetChatId);
    if (window.matchMedia("(pointer: fine)").matches) {
        input.focus();
    }
}

function closeChat() {
    openId = null;
    activeBox.hidden = true;
    placeholder.hidden = false;
    layout.classList.remove("is-chat-open");   // phone: back to the list
    renderChatList();
}

function fillHeader(conversation) {
    paintAvatar(userAvatar, conversation);
    userName.textContent = conversation.name;
    userRole.textContent = conversation.headerInfo;
    // Avatar + name -> the person's public profile
    if (conversation.uid) {
        userLink.href = "student.html?id=" + encodeURIComponent(conversation.uid);
        userLink.setAttribute("aria-label", t("chat.profile.aria", { name: conversation.name }));
    } else {
        userLink.removeAttribute("href");
        userLink.removeAttribute("aria-label");
    }

    renderHeaderItems(conversation.items);
}

// Top of the chat: every item I'm talking about with this person (sold ones are already gone).
// Photo if the item has one, otherwise its name + price. Scrolls sideways when there are many.
function renderHeaderItems(items) {
    itemsBox.replaceChildren();
    itemsBox.hidden = items.length === 0;

    items.forEach((item) => {
        const link = el("a", "chat-item");
        link.href = "item-detail.html?id=" + encodeURIComponent(item.listingId);
        link.title = item.title + " · " + item.price;      // full name on hover

        if (item.imageUrl) {
            const image = el("img", "chat-item-img");
            image.src = item.imageUrl;
            image.alt = item.title;
            // broken photo -> show the text instead
            image.addEventListener("error", () => {
                link.classList.add("is-text");
                link.replaceChildren(itemText(item));
            }, { once: true });
            link.appendChild(image);
        } else {
            link.classList.add("is-text");
            link.appendChild(itemText(item));
        }
        itemsBox.appendChild(link);
    });
}

function itemText(item) {
    const box = el("span", "chat-item-info");
    box.append(
        el("span", "chat-item-title", item.title),
        el("span", "chat-item-price", item.price)
    );
    return box;
}

// ---------- 10. Message bubbles ----------
function renderMessages() {
    const conversation = findConversation(openId);
    if (!conversation) return;

    messagesEl.replaceChildren();
    messagesEl.appendChild(el("p", "chat-sample-note", t("chat.sampleNote")));

    allMessages(conversation).forEach((msg) => {
        const bubble = el("div", "chat-bubble " + (msg.mine ? "is-mine" : "is-theirs"));

        (msg.attachments || []).forEach((att) => bubble.appendChild(renderAttachment(att)));
        if (msg.text) bubble.appendChild(el("p", "chat-bubble-text", msg.text));
        bubble.appendChild(el("span", "chat-bubble-time", formatBubbleTime(msg.time)));

        messagesEl.appendChild(bubble);
    });

    messagesEl.scrollTop = messagesEl.scrollHeight;
}

// ---------- 10b. Attachments (sample: only in this browser tab) ----------
const fileInput = document.getElementById("chatFile");
const attachBtn = document.getElementById("chatAttach");
const attachPreview = document.getElementById("chatAttachPreview");

const MAX_FILES = 5;
const MAX_SIZE_MB = 20;
let pendingFiles = [];          // [{ kind, name, size, url }] picked but not sent yet

function fileKind(file) {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    return "file";
}

function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
}

// Open the hidden file picker
attachBtn.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
    let error = "";

    for (const file of fileInput.files) {
        if (pendingFiles.length >= MAX_FILES) {
            error = t("chat.attach.tooMany").replace("{max}", MAX_FILES);
            break;
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            error = t("chat.attach.tooBig")
                .replace("{name}", file.name)
                .replace("{max}", MAX_SIZE_MB);
            continue;
        }
        pendingFiles.push({
            kind: fileKind(file),
            name: file.name,
            size: file.size,
            url: URL.createObjectURL(file)
        });
    }

    fileInput.value = "";        // so picking the same file again still fires "change"
    renderPending(error);
    input.focus();
});

// Small preview chips above the input
function renderPending(errorText = "") {
    attachPreview.replaceChildren();

    pendingFiles.forEach((att, index) => {
        const chip = el("div", "attach-chip");

        if (att.kind === "image") {
            const thumb = el("img", "attach-chip-thumb");
            thumb.src = att.url;
            thumb.alt = "";
            chip.appendChild(thumb);
        } else {
            chip.appendChild(el("span", "attach-chip-icon", att.kind === "video" ? "🎬" : "📄"));
        }

        chip.appendChild(el("span", "attach-chip-name", att.name));

        const remove = el("button", "attach-chip-remove", "✕");
        remove.type = "button";
        remove.setAttribute("aria-label", "Remove " + att.name);
        remove.addEventListener("click", () => {
            URL.revokeObjectURL(att.url);    // free the memory
            pendingFiles.splice(index, 1);
            renderPending();
        });
        chip.appendChild(remove);

        attachPreview.appendChild(chip);
    });

    if (errorText) attachPreview.appendChild(el("p", "attach-error", errorText));
    attachPreview.hidden = attachPreview.children.length === 0;
}

// Throw away picked files (e.g. when switching to another chat)
function clearPending() {
    pendingFiles.forEach((att) => URL.revokeObjectURL(att.url));
    pendingFiles = [];
    renderPending();
}

// One attachment inside a bubble
function renderAttachment(att) {
    if (att.kind === "image") {
        const link = el("a", "chat-bubble-media");
        link.href = att.url;
        link.target = "_blank";
        link.rel = "noopener";
        const img = el("img", "chat-bubble-img");
        img.src = att.url;
        img.alt = att.name;
        img.addEventListener("load", scrollToBottom);   // images load late -> re-scroll
        link.appendChild(img);
        return link;
    }

    if (att.kind === "video") {
        const video = el("video", "chat-bubble-video");
        video.src = att.url;
        video.controls = true;
        video.preload = "metadata";
        video.playsInline = true;
        video.addEventListener("loadedmetadata", scrollToBottom);
        return video;
    }

    const link = el("a", "chat-bubble-file");
    link.href = att.url;
    link.download = att.name;          // clicking downloads it with its real name
    link.append(
        el("span", "chat-bubble-file-icon", "📄"),
        el("span", "chat-bubble-file-name", att.name),
        el("span", "chat-bubble-file-size", formatSize(att.size))
    );
    return link;
}

// Text for the chat list preview when a message has no text
function previewText(msg) {
    if (msg.text) return msg.text;
    const att = (msg.attachments || [])[0];
    if (!att) return "";
    if (att.kind === "image") return "📷 " + t("chat.preview.photo");
    if (att.kind === "video") return "🎬 " + t("chat.preview.video");
    return "📄 " + att.name;
}

// ---------- 11. Sending (sample: only on this page) ----------
form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();
    if ((!text && pendingFiles.length === 0) || !openId) return;

    if (!typedMessages[openId]) typedMessages[openId] = [];
    typedMessages[openId].push({
        mine: true,
        text: text,
        time: new Date(),
        attachments: pendingFiles        // links move into the message, so don't revoke them
    });

    pendingFiles = [];
    renderPending();
    input.value = "";
    renderMessages();
    renderChatList();
});

// Meeting point chosen on the map -> show it as my sample message
document.addEventListener("meetingpoint:set", (e) => {
    if (!openId) return;
    if (!typedMessages[openId]) typedMessages[openId] = [];
    typedMessages[openId].push({
        mine: true,
        text: t("chat.meet.bubble").replace("{name}", e.detail.name),
        time: new Date()
    });
    renderMessages();
    renderChatList();   // update the preview in the list
});

// ---------- 12. Add a person by email ----------
function showAddMessage(key, type) {
    addMessageKey = key || "";
    addMessageType = type || "info";
    addMessage.textContent = addMessageKey ? t(addMessageKey) : "";
    addMessage.className = "chat-add-message is-" + addMessageType;
    addMessage.hidden = !addMessageKey;
}

function setAddFormOpen(open) {
    addForm.hidden = !open;
    addToggle.setAttribute("aria-expanded", String(open));
    showAddMessage("", "info");
    if (open) {
        addEmail.focus();
    } else {
        addForm.reset();
    }
}

addToggle.addEventListener("click", () => setAddFormOpen(addForm.hidden));
addCancel.addEventListener("click", () => setAddFormOpen(false));

addForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = addEmail.value.trim().toLowerCase();
    if (!email) return;
    if (email === me.email) {
        showAddMessage("chat.add.self", "error");
        return;
    }

    addSubmit.disabled = true;
    showAddMessage("chat.add.searching", "info");

    try {
        const person = await findUserByEmail(email);
        if (!person) {
            showAddMessage("chat.add.notFound", "error");
            return;
        }

        await addContact(me.uid, person);

        // The contacts listener will add them to the list -> open the chat when they appear
        pendingOpenId = "person_" + person.uid;
        if (findConversation(pendingOpenId)) {
            openChat(pendingOpenId);
            pendingOpenId = null;
        }
        setAddFormOpen(false);
    } catch (err) {
        console.error(err);
        showAddMessage(err.code === "permission-denied" ? "chat.add.denied" : "chat.add.error", "error");
    } finally {
        addSubmit.disabled = false;
    }
});

// ---------- 13. "Contact Seller" (messages.html?listingId=...) ----------
async function handleContactSeller() {
    const params = new URLSearchParams(window.location.search);
    const listingId = params.get("listingId");
    if (!listingId) return;

    history.replaceState(null, "", "messages.html");

    try {
        const listing = await getListing(listingId);
        if (!listing) {
            showStatus("chat.status.noListing");
            return;
        }
        if (listing.ownerId === me.uid) {
            showStatus("chat.status.ownListing");
            return;
        }

        pendingOpenId = await getOrCreateChat(listing, me);
        if (findConversation(pendingOpenId)) {
            openChat(pendingOpenId);
            pendingOpenId = null;
        }
    } catch (err) {
        console.error(err);
        showStatus("chat.status.startError");
    }
}

// ---------- 14. Language changed (🌐 button) -> redraw everything made in JS ----------
// Static HTML (data-i18n) is translated by listings-i18n.js by itself.
document.addEventListener("ewha:langchange", () => {
    document.title = t("chat.pageTitle");
    showStatus(statusKey);                         // same message, new language
    showAddMessage(addMessageKey, addMessageType);
    renderTabBadges();
    if (me) {
        rebuildConversations();                    // list: roles, "Free", times, previews
        renderMessages();                          // bubbles: sample text, times
    }
});

// ---------- 15. Start: wait for the login ----------
onUserChanged((user) => {
    if (!user) {
        if (stopChats) stopChats();
        if (stopContacts) stopContacts();
        stopChats = null;
        stopContacts = null;
        stopAllListingWatchers();
        closeChat();
        layout.hidden = true;
        showStatus("chat.status.login");
        return;
    }

    me = user;
    // Make sure others can find me by email (doesn't block the page if it fails)
    saveMyLookup(me).catch((err) => console.warn("Could not save my email lookup:", err));
    layout.hidden = false;
    showStatus("");
    startWatchingChats();      // listing chats of the Buying tab
    startWatchingContacts();   // people added by email
    handleContactSeller();     // if the URL has ?listingId=...
});