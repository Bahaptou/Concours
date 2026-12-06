/* Preview cards of corpus entries, shown when the pointer rests on an element naming an entry
 * (data-entry-preview="<id>": links of the texts, lists, chips, menus, graph boxes), on every page
 * loading this script: nothing to wire, the attribute is enough. A card shows the whole entry in a
 * scrolling area: its text, its code, its citations both ways, its notes and questions.
 * Cards stack: resting on an entry named inside a card opens another one on top, and all of them
 * stay as long as the pointer is in a card. They close together once it goes elsewhere. Slow to
 * come (SHOW_DELAY), quick to go (HIDE_DELAY: just the time to reach a card); placed above the
 * element (below when there is more room there), never over it, so the element stays clickable.
 * The scrolling area keeps the height chosen on opening, so that an image loading late moves
 * nothing. Escape closes the card on top. Needs markdown.js and the corpus entries. */
(function (FRM, ui) {
  "use strict";

  const { esc } = ui;
  const SHOW_DELAY = 600;
  const HIDE_DELAY = 150;
  const BODY_MAX = 320; // px, height of the scrolling area
  const BODY_MIN = 140;
  const GAP = 8;

  const stack = []; // open cards, the last one on top: { card, anchor }
  let pending = null; // element waiting for SHOW_DELAY
  let silenced = null; // element pressed: no card for it until the pointer leaves it
  let pointerInCard = false;
  let showTimer = null;
  let hideTimer = null;

  const cardOf = (target) => (target instanceof Element ? target.closest(".entry-preview") : null);
  const named = (target) => (target instanceof Element ? target.closest("[data-entry-preview]") : null);

  // ------------------------------------------------------------------ content of a card

  function entryList(ids) {
    return ids
      .map((id) => {
        const other = FRM.findEntry(id);
        return other
          ? `<li>${ui.typeTag(other.type)} <a href="${ui.entryHref(other)}" data-entry-preview="${esc(other.id)}">${esc(other.titre)}</a></li>`
          : `<li class="muted">${esc(id)} (inconnue)</li>`;
      })
      .join("");
  }

  function noteList(uses) {
    return uses
      .map((use) => FRM.findReading(use.reading))
      .filter(Boolean)
      .map((reading) => `<li><a href="${ui.readingHref(reading)}#notes-card">${esc(reading.tag)}</a> · ${esc(reading.title)}</li>`)
      .join("");
  }

  function questionList(questions) {
    return questions
      .map((q) => ({ q, reading: FRM.findReading(q.reading) }))
      .filter(({ reading }) => reading)
      .map(({ q, reading }) => `<li><a href="question.html?reading=${reading.id}&amp;q=${encodeURIComponent(q.id)}">${esc(reading.tag)} · Q.${esc(q.id)}</a></li>`)
      .join("");
  }

  const section = (title, items) => (items ? `<div class="ep-links"><h4>${title}</h4><ul>${items}</ul></div>` : "");

  function content(entry) {
    // Back-links computed from every entry: the entries sent by the API carry no citedBy.
    const others = FRM.corpusEntries().filter((other) => other.id !== entry.id);
    const citedBy = others.filter((other) => (other.cites || []).includes(entry.id)).map((other) => other.id);
    const importedBy = others.filter((other) => (other.imports || []).includes(entry.id)).map((other) => other.id);
    const code = entry.code ? `<div class="ep-links"><h4>Code Python</h4>${ui.codeBlock(entry.code)}</div>` : "";
    return `
<div class="ep-head">${ui.typeTag(entry.type)}<strong>${esc(entry.titre)}</strong></div>
<div class="ep-body">
${FRM.renderEntryBox ? FRM.renderEntryBox(entry, { depth: 1 }) : ""}
${code}
${section("Cite", entryList(entry.cites || []))}
${section("Citée par", entryList(citedBy))}
${section("Briques importées", entryList(entry.imports || []))}
${section("Importée par", entryList(importedBy))}
${section("Utilisée dans les fiches", noteList(entry.usedBy || []))}
${section("Questions liées", questionList(entry.questions || []))}
</div>
<div class="ep-foot"><span class="eauthors">${ui.contributorBadges(entry.journal || [])}</span><a class="btn" href="${ui.entryHref(entry)}">Ouvrir l'entrée →</a></div>`;
  }

  // ------------------------------------------------------------------ the stack

  function cancelShow() {
    clearTimeout(showTimer);
    pending = null;
  }
  function cancelHide() {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  /** Removes the cards from `index` up. */
  function closeFrom(index) {
    stack.splice(index).forEach(({ card }) => card.remove());
  }
  function closeAll() {
    cancelHide();
    closeFrom(0);
    pointerInCard = false;
  }
  /** Closes every card shortly; moving on elsewhere does not push the moment back. */
  function hideSoon() {
    if (stack.length && hideTimer === null) hideTimer = setTimeout(closeAll, HIDE_DELAY);
  }

  /** Places the card above `el`, or below when there is more room there. */
  function place(card, el) {
    const body = card.querySelector(".ep-body");
    body.style.height = `${BODY_MAX}px`;
    const chrome = card.offsetHeight - BODY_MAX; // head, foot and spacing
    const box = el.getBoundingClientRect();
    const frame = document.body.getBoundingClientRect();
    // Room above, below the site header when it shows (it covers the top of the window).
    const header = document.querySelector("header.top:not(.is-hidden)");
    const ceiling = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    const roomAbove = box.top - ceiling - GAP;
    const roomBelow = document.documentElement.clientHeight - box.bottom - GAP;
    const above = roomAbove >= chrome + BODY_MAX || roomAbove >= roomBelow;
    const height = Math.max(BODY_MIN, Math.min(BODY_MAX, (above ? roomAbove : roomBelow) - chrome));
    body.style.height = `${height}px`;
    const left = Math.min(Math.max(box.left + box.width / 2 - card.offsetWidth / 2 - frame.left, 0), Math.max(frame.width - card.offsetWidth, 0));
    card.style.left = `${left}px`;
    card.style.top = `${(above ? box.top - card.offsetHeight - GAP : box.bottom + GAP) - frame.top}px`;
  }

  function show(el) {
    cancelShow();
    const entry = FRM.findEntry(el.dataset.entryPreview);
    if (!entry || !el.isConnected) return;
    if (!cardOf(el)) closeAll(); // named on the page: a new stack
    cancelHide();
    const old = stack.findIndex((item) => item.anchor === el);
    if (old !== -1) stack.splice(old, 1)[0].card.remove(); // comes back on top
    const card = Object.assign(document.createElement("div"), { className: "entry-preview", innerHTML: content(entry) });
    card.dataset.entry = entry.id;
    document.body.classList.add("preview-host"); // the cards are placed against the body
    document.body.appendChild(card); // the last one in the page is on top
    place(card, el);
    stack.push({ card, anchor: el });
  }

  // ------------------------------------------------------------------ pointer and keyboard

  document.addEventListener("pointermove", (event) => {
    if (event.buttons) return cancelShow(); // dragging: the graph, a scrollbar, a selection
    const card = cardOf(event.target);
    const el = named(event.target);
    pointerInCard = Boolean(card);
    if (card) cancelHide();
    else if (el && stack.length && el === stack[0].anchor) {
      cancelHide(); // back on the element that opened the stack: its card stays
      closeFrom(1);
    } else hideSoon();

    if (el !== silenced) silenced = null;
    if (!el || el === silenced) return cancelShow();
    if (card && card.dataset.entry === el.dataset.entryPreview) return cancelShow(); // itself
    if (stack.length && stack[stack.length - 1].anchor === el) return cancelShow(); // already on top
    if (el === pending) return; // moving within the element does not restart the delay
    cancelShow();
    pending = el;
    showTimer = setTimeout(() => show(el), SHOW_DELAY);
  });

  document.documentElement.addEventListener("pointerleave", () => {
    pointerInCard = false;
    cancelShow();
    hideSoon();
  });

  // Capture: menus and the graph handle the press themselves.
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (cardOf(event.target)) return;
      cancelShow();
      closeAll();
      silenced = named(event.target);
    },
    true
  );

  /** Can an element between `target` and its card still scroll the way the wheel turns? */
  function canScroll(target, card, dx, dy) {
    const across = Math.abs(dx) > Math.abs(dy);
    for (let el = target; el && el !== card; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (!/auto|scroll/.test(across ? style.overflowX : style.overflowY)) continue;
      const at = across ? el.scrollLeft : el.scrollTop;
      const max = across ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
      if ((across ? dx : dy) < 0 ? at > 0 : at < max - 1) return true;
    }
    return false;
  }

  document.addEventListener(
    "wheel",
    (event) => {
      const card = cardOf(event.target);
      if (!card) {
        cancelShow();
        return closeAll(); // the page scrolls, or the graph zooms: the elements move
      }
      // In a card the wheel never reaches the page, which would slide away under the pointer.
      if (!event.ctrlKey && !canScroll(event.target, card, event.deltaX, event.deltaY)) event.preventDefault();
    },
    { capture: true, passive: false }
  );

  document.addEventListener(
    "scroll",
    (event) => {
      if (pointerInCard || cardOf(event.target)) return;
      cancelShow();
      closeAll();
    },
    true
  );

  document.addEventListener(
    "keydown",
    (event) => {
      cancelShow();
      if (event.key === "Escape") return closeFrom(Math.max(stack.length - 1, 0));
      if (!pointerInCard) closeAll(); // typing in an editor
    },
    true
  );
})(window.FRM, window.FRM.ui);
