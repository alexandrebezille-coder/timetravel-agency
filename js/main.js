/* TimeTravel Agency — interactions */
(function () {
  "use strict";

  /* ----- Sticky nav shadow on scroll ----- */
  const nav = document.querySelector(".nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ----- Mobile menu ----- */
  const menu = document.getElementById("mobileMenu");
  const openBtn = document.getElementById("menuOpen");
  const closeBtn = document.getElementById("menuClose");
  const setMenu = (open) => {
    if (!menu) return;
    menu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
  };
  if (openBtn) openBtn.addEventListener("click", () => setMenu(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setMenu(false));
  if (menu) menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ----- Favorite (heart) toggles ----- */
  document.querySelectorAll(".dcard__fav").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const active = btn.classList.toggle("is-active");
      btn.setAttribute("aria-pressed", String(active));
    });
  });

  /* ----- FAQ accordion ----- */
  document.querySelectorAll(".faq__item").forEach((item) => {
    const q = item.querySelector(".faq__q");
    const a = item.querySelector(".faq__a");
    if (!q || !a) return;
    q.addEventListener("click", () => {
      const open = item.classList.toggle("is-open");
      q.setAttribute("aria-expanded", String(open));
      a.style.maxHeight = open ? a.scrollHeight + "px" : "0";
    });
  });

  /* ----- Filter chips (voyages page) ----- */
  const chips = document.querySelectorAll(".chip");
  if (chips.length) {
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => { c.classList.remove("is-active"); c.setAttribute("aria-pressed", "false"); });
        chip.classList.add("is-active");
        chip.setAttribute("aria-pressed", "true");
        const filter = chip.dataset.filter;
        document.querySelectorAll("[data-era]").forEach((el) => {
          const show = filter === "all" || el.dataset.era === filter;
          el.style.display = show ? "" : "none";
        });
      });
    });
  }

  /* ----- Contact form (demo, no backend) ----- */
  const form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const success = document.getElementById("formSuccess");
      if (success) success.classList.add("show");
      form.reset();
      if (success) success.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ----- Hero search bar → go to voyages with destination ----- */
  const searchBtn = document.getElementById("searchGo");
  if (searchBtn) {
    searchBtn.addEventListener("click", () => {
      const sel = document.getElementById("searchDest");
      const dest = sel ? sel.value : "";
      window.location.href = "voyages.html" + (dest ? "#" + dest : "");
    });
  }

  /* ----- Scroll reveal ----- */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (!("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("in"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      reveals.forEach((el) => io.observe(el));
    }
  }

  /* ----- Footer year ----- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ----- Booking form: automated validation hardening ----- */
  const dateInput = document.getElementById("date");
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today; // refuse les dates passées (validation native)
  }
})();

/* ==========================================================================
   Chatbot "Horloge" — assistant temporel (conseils + FAQ automatisée)
   ========================================================================== */
(function () {
  "use strict";

  /* ---- Build UI ---- */
  const launcher = document.createElement("button");
  launcher.className = "tt-launcher";
  launcher.setAttribute("aria-label", "Ouvrir l'assistant TimeTravel");
  launcher.innerHTML =
    '<span class="tt-launcher__pulse"></span>' +
    '<span class="tt-launcher__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>' +
    '<span class="tt-launcher__label">Demander conseil</span>';

  const chat = document.createElement("section");
  chat.className = "tt-chat";
  chat.setAttribute("role", "dialog");
  chat.setAttribute("aria-label", "Assistant TimeTravel");
  chat.innerHTML =
    '<div class="tt-chat__head">' +
      '<span class="tt-chat__avatar"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>' +
      '<span class="tt-chat__title"><b>Horloge</b><small>Assistant temporel · en ligne</small></span>' +
      '<button class="tt-chat__close" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '</div>' +
    '<div class="tt-chat__body" id="ttBody"></div>' +
    '<div class="tt-chat__quick" id="ttQuick"></div>' +
    '<form class="tt-chat__input" id="ttForm">' +
      '<input type="text" id="ttInput" autocomplete="off" placeholder="Posez votre question…" aria-label="Votre message" />' +
      '<button class="tt-chat__send" type="submit" aria-label="Envoyer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg></button>' +
    '</form>';

  document.body.appendChild(launcher);
  document.body.appendChild(chat);

  const body = chat.querySelector("#ttBody");
  const quickWrap = chat.querySelector("#ttQuick");
  const form = chat.querySelector("#ttForm");
  const input = chat.querySelector("#ttInput");
  let greeted = false;

  /* ---- Helpers ---- */
  const norm = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function scrollDown() { body.scrollTop = body.scrollHeight; }

  function addMsg(html, who) {
    const m = document.createElement("div");
    m.className = "tt-msg tt-msg--" + who;
    m.innerHTML = html;
    body.appendChild(m);
    scrollDown();
  }

  function setQuick(items) {
    quickWrap.innerHTML = "";
    (items || []).forEach((label) => {
      const b = document.createElement("button");
      b.className = "tt-quick";
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => handle(label));
      quickWrap.appendChild(b);
    });
  }

  function botReply(payload) {
    const typing = document.createElement("div");
    typing.className = "tt-typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(typing);
    scrollDown();
    setTimeout(() => {
      typing.remove();
      addMsg(payload.html, "bot");
      setQuick(payload.quick);
    }, 520);
  }

  /* ---- Knowledge base ---- */
  const DEFAULT_QUICK = ["Conseille-moi une époque", "Voir les prix", "Est-ce sûr ?", "Réserver"];

  const INFO = {
    paris:
      "🗼 <b>Paris 1889</b> — 3 jours, dès <b>12 900 €</b>.<br>Vivez l'inauguration de la tour Eiffel, dînez dans un appartement haussmannien et valsez au Champ-de-Mars. Parfait pour une escapade <b>romantique et culturelle</b>. <a href='voyages.html#paris-1889'>Voir le voyage →</a>",
    cretace:
      "🦕 <b>Crétacé</b> — 5 jours, dès <b>24 500 €</b>.<br>Observez les dinosaures depuis un abri blindé, safari en véhicule silencieux et nuits sous dôme de protection. Notre voyage le plus <b>extrême</b>. <a href='voyages.html#cretace'>Voir le voyage →</a>",
    florence:
      "🖼️ <b>Florence 1504</b> — 4 jours, dès <b>15 800 €</b>.<br>Assistez au dévoilement du David, visitez un atelier d'artiste et savourez un banquet chez les Médicis. L'<b>âge d'or de l'art</b>. <a href='voyages.html#florence-1504'>Voir le voyage →</a>",
  };

  function reco(kind) {
    if (kind === "aventure")
      return { html: "Pour les amateurs de sensations fortes, foncez au <b>Crétacé</b> ! 🦕<br><br>" + INFO.cretace, quick: ["Est-ce sûr ?", "Voir les prix", "Réserver"] };
    if (kind === "culture")
      return { html: "Si vous aimez l'art et l'histoire, <b>Florence 1504</b> est faite pour vous. 🖼️<br><br>" + INFO.florence, quick: ["Combien de temps ?", "Réserver", "Une autre idée"] };
    if (kind === "romance")
      return { html: "Pour une parenthèse romantique, rien ne vaut <b>Paris 1889</b> sous les premières lumières électriques. ✨<br><br>" + INFO.paris, quick: ["Voir les prix", "Réserver", "Une autre idée"] };
    if (kind === "famille")
      return { html: "En famille, je conseille <b>Florence 1504</b> ou <b>Paris 1889</b> : accessibles, sûrs et émerveillants pour petits et grands.<br><br>" + INFO.florence, quick: ["Et Paris 1889 ?", "Est-ce sûr ?", "Réserver"] };
    return null;
  }

  function answer(raw) {
    const t = norm(raw);
    const has = (re) => re.test(t);

    if (has(/(bonjour|salut|coucou|hello|bonsoir|hey|yo)\b/))
      return { html: "Bonjour 👋 Je suis <b>Horloge</b>, votre assistant temporel. Je peux vous conseiller une époque, détailler nos voyages ou répondre à vos questions. Que puis-je faire pour vous ?", quick: DEFAULT_QUICK };

    if (has(/conseil|recommand|quelle epoque|que me conseil|aide moi|choisir|sais pas|hesit|sugger|idee/))
      return { html: "Avec plaisir ! Quel type d'expérience recherchez-vous ?", quick: ["Plutôt aventure", "Art & culture", "Romantique", "En famille"] };

    if (has(/aventure|adrenalin|sensation|extreme|frisson|action/)) return reco("aventure");
    if (has(/\bart\b|culture|peinture|musee|tableau|artist/)) return reco("culture");
    if (has(/romantiq|romance|couple|amour|duo|saint-valentin|saint valentin/)) return reco("romance");
    if (has(/famille|enfant|petits|kids/)) return reco("famille");

    if (has(/cretace|dinosaure|prehist|jurassiq|t-rex|trex/)) return { html: INFO.cretace, quick: ["Est-ce sûr ?", "Voir les prix", "Réserver"] };
    if (has(/florence|1504|medicis|david|michel-ange|michel ange|vinci|renaissance/)) return { html: INFO.florence, quick: ["Combien de temps ?", "Réserver", "Une autre idée"] };
    if (has(/paris|1889|eiffel|belle epoque/)) return { html: INFO.paris, quick: ["Voir les prix", "Réserver", "Une autre idée"] };

    if (has(/prix|tarif|cout|combien ca|combien c|budget|euro|cher/))
      return { html: "Voici nos tarifs tout compris, par personne :<br>🗼 <b>Paris 1889</b> — dès 12 900 € (3 j)<br>🦕 <b>Crétacé</b> — dès 24 500 € (5 j)<br>🖼️ <b>Florence 1504</b> — dès 15 800 € (4 j)", quick: ["Conseille-moi une époque", "Réserver"] };

    if (has(/duree|combien de temps|combien de jour|sejour|ca dure|long/))
      return { html: "Les séjours durent de 3 à 5 jours sur place… mais vous revenez à la <b>seconde exacte</b> de votre départ ! ⏱️<br>Paris : 3 j · Florence : 4 j · Crétacé : 5 j.", quick: DEFAULT_QUICK };

    if (has(/securit|danger|risqu|\bsur\b|\bsure\b|peur|safe|protege/))
      return { html: "Votre sécurité est notre priorité absolue 🛡️ : bracelet de rappel d'urgence, champ d'isolement chrono-stable et guides formés aux premiers secours. <b>100 % de nos voyageurs reviennent en parfaite santé.</b>", quick: ["Peut-on changer le passé ?", "Réserver"] };

    if (has(/paradoxe|changer le passe|modifier|alterer|futur|histoire chang/))
      return { html: "Impossible — et c'est voulu ! Un champ d'isolement vous empêche d'altérer la trame historique. Vous êtes un <b>observateur privilégié</b> : vous voyez tout, l'Histoire suit son cours.", quick: ["Est-ce sûr ?", "Réserver"] };

    if (has(/emporter|apporter|bagage|valise|prendre|tenue|vetement|habit/))
      return { html: "Rien à prévoir ! 🎩 Tenues d'époque, monnaie locale et équipement de sécurité sont <b>entièrement fournis</b>. Vos objets contemporains restent au terminal de départ.", quick: ["Conseille-moi une époque", "Réserver"] };

    if (has(/prepar|condition physique|sante|medical|forme|entrain/))
      return { html: "Paris et Florence sont accessibles à tous. Le Crétacé demande une condition physique correcte. Un briefing d'une demi-journée et un examen médical léger précèdent chaque départ. 🩺", quick: ["Est-ce sûr ?", "Réserver"] };

    if (has(/reserv|booking|\bbook\b|inscri|comment faire|comment partir|je veux partir|acheter/))
      return { html: "Excellente décision ! 🎉 Rendez-vous sur notre <a href='contact.html'>formulaire de réservation</a> : choisissez l'époque, vos dates et le nombre de voyageurs. Un conseiller vous recontacte sous 24 h.", quick: ["Conseille-moi une époque", "Voir les prix"] };

    if (has(/et paris/)) return { html: INFO.paris, quick: ["Voir les prix", "Réserver"] };
    if (has(/une autre idee|autre|sinon/)) return { html: "Bien sûr ! Dites-moi ce qui vous fait vibrer 👇", quick: ["Plutôt aventure", "Art & culture", "Romantique"] };

    if (has(/merci|super|genial|parfait|cool|top|au revoir|bye/))
      return { html: "Avec plaisir ! Bon voyage à travers le temps 🕰️ N'hésitez pas si vous avez d'autres questions.", quick: DEFAULT_QUICK };

    return { html: "Je n'ai pas tout saisi 🤔 Mais je peux vous aider sur les <b>destinations</b>, les <b>prix</b>, la <b>sécurité</b> ou la <b>réservation</b>. Que voulez-vous savoir ?", quick: DEFAULT_QUICK };
  }

  function handle(text) {
    if (!text.trim()) return;
    addMsg(text.replace(/</g, "&lt;"), "user");
    setQuick([]);
    botReply(answer(text));
  }

  /* ---- Open / close ---- */
  function open() {
    chat.classList.add("is-open");
    launcher.classList.add("is-hidden");
    if (!greeted) {
      greeted = true;
      botReply({
        html: "Bonjour 👋 Je suis <b>Horloge</b>, votre assistant temporel. Envie d'un conseil sur l'époque idéale, ou une question sur nos voyages ?",
        quick: DEFAULT_QUICK,
      });
    }
    setTimeout(() => input.focus(), 300);
  }
  function close() {
    chat.classList.remove("is-open");
    launcher.classList.remove("is-hidden");
  }

  launcher.addEventListener("click", open);
  chat.querySelector(".tt-chat__close").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && chat.classList.contains("is-open")) close(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    handle(v);
  });
})();
