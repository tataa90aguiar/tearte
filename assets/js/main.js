/**
 * TEARTE — Interações principais, Analytics, Filtros e Modal de Reserva (PT / EN)
 */
(function () {
  "use strict";

  var CFG = window.TEARTE_SITE_CONFIG || {};
  var LANG = document.documentElement.lang && document.documentElement.lang.toLowerCase().indexOf("en") === 0 ? "en" : "pt";

  /* ========================================================================
     1. Analytics (Meta Pixel + GA4)
     ======================================================================== */
  function initAnalytics() {
    if (CFG.META_PIXEL_ID && typeof window.fbq !== "function") {
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", CFG.META_PIXEL_ID);
      window.fbq("track", "PageView");
    }

    if (CFG.GA4_ID && typeof window.gtag !== "function") {
      var gs = document.createElement("script");
      gs.async = true;
      gs.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CFG.GA4_ID);
      document.head.appendChild(gs);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", CFG.GA4_ID);
    }
  }

  function track(eventName, params) {
    params = params || {};
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, params);
      }
      if (typeof window.fbq === "function") {
        var metaEvent = "CustomEvent";
        if (eventName === "view_service") metaEvent = "ViewContent";
        if (eventName === "begin_checkout" || eventName === "click_infinitepay") metaEvent = "InitiateCheckout";
        if (eventName === "click_whatsapp" || eventName === "click_calendar" || eventName === "click_email") metaEvent = "Lead";
        if (metaEvent === "CustomEvent") {
          window.fbq("trackCustom", eventName, params);
        } else {
          window.fbq("track", metaEvent, params);
        }
      }
    } catch (_err) {
      // Nunca bloquear a navegação do usuário por falha de rastreamento
    }
  }

  /* ========================================================================
     2. Helpers de URL
     ======================================================================== */
  function buildWhatsAppUrl(message) {
    var phone = String(CFG.WHATSAPP_NUMBER || "5511986358824").replace(/\D/g, "");
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }

  function buildMailtoUrl(subject, body) {
    var email = CFG.CONTACT_EMAIL || "contato@tearteastrologia.com.br";
    return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function formatBRL(value) {
    return "R$ " + Number(value).toFixed(2).replace(".", ",");
  }

  /* ========================================================================
     3. Menu Mobile
     ======================================================================== */
  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", function () {
      var isOpen = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ========================================================================
     4. Preenchimento dinâmico de links externos (config.js)
     ======================================================================== */
  function hydrateDynamicLinks() {
    var links = CFG.LINKS || {};

    document.querySelectorAll("[data-config-link]").forEach(function (el) {
      var key = el.getAttribute("data-config-link");
      if (key === "planner-pt") {
        el.setAttribute("href", links.plannerPtCheckout || links.plannerPtPage || "#");
      } else if (key === "planner-pt-page") {
        el.setAttribute("href", links.plannerPtPage || "#");
      } else if (key === "planner-en") {
        el.setAttribute("href", links.plannerEnCheckout || links.plannerEnPage || "#");
      } else if (key === "planner-en-page") {
        el.setAttribute("href", links.plannerEnPage || "#");
      } else if (key === "ciclo-criador") {
        el.setAttribute("href", links.cicloCriadorUrl || "https://tearteastrologia.com.br/ciclo-criador/");
      } else if (key === "ciclo-criador-checkout") {
        el.setAttribute(
          "href",
          links.cicloCriadorCheckout ||
            "https://pay.hotmart.com/E107999587X?off=agc4wpbw"
        );
      } else if (key === "calendar") {
        el.setAttribute("href", CFG.GOOGLE_CALENDAR_URL || "#");
      } else if (key === "whatsapp-general-pt") {
        el.setAttribute("href", buildWhatsAppUrl("Olá! Vim pelo site da TEARTE e gostaria de tirar uma dúvida."));
      } else if (key === "whatsapp-general-en") {
        el.setAttribute("href", buildWhatsAppUrl("Hi Thaís! I came from the TEARTE website and have a question about a reading."));
      } else if (key === "instagram") {
        el.setAttribute("href", links.instagram || "https://www.instagram.com/tearte.astrologia/");
      } else if (key === "threads") {
        el.setAttribute("href", links.threads || "https://www.threads.net/@tearteastrologia");
      } else if (key === "facebook") {
        el.setAttribute("href", links.facebook || "https://www.facebook.com/search/top?q=Tearte%20Astrologia");
      } else if (key === "substack") {
        if (links.substackUrl) {
          el.setAttribute("href", links.substackUrl);
        } else {
          el.setAttribute(
            "href",
            LANG === "en"
              ? buildWhatsAppUrl("Hi! Please let me know when the TEARTE Newsletter opens.")
              : buildWhatsAppUrl("Olá! Quero ser avisada sobre a Newsletter TEARTE.")
          );
        }
      }
    });

    document.querySelectorAll("[data-track]").forEach(function (el) {
      el.addEventListener("click", function () {
        track(el.getAttribute("data-track"), {
          language: LANG,
          label: el.getAttribute("data-track-label") || el.textContent.trim().slice(0, 60)
        });
      });
    });

    var nlForm = document.getElementById("tearte-newsletter-form");
    if (nlForm) {
      if (links.newsletterFormAction) {
        nlForm.setAttribute("action", links.newsletterFormAction);
      }
      nlForm.addEventListener("submit", function () {
        track("newsletter_signup", { language: LANG, list: "newsletter_site" });
        if (typeof window.fbq === "function") {
          try { window.fbq("track", "Lead", { content_name: "Newsletter TEARTE" }); } catch (_e) {}
        }
      });
    }
  }

  /* ========================================================================
     5. Renderização da Lista de Serviços (HTML 100% acessível)
     ======================================================================== */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderServicesList() {
    var container = document.getElementById("services-list");
    if (!container) return;

    var list = LANG === "en" ? (CFG.SERVICES_EN || []) : (CFG.SERVICES_PT || []);
    var ctaLabel = LANG === "en" ? "Book this reading" : "Reservar esta leitura";
    var appCtaLabel = "Quero saber mais / Reservar";

    var html = list.map(function (svc) {
      var badgeHtml = svc.badge
        ? '<span class="row-badge">' + escapeHtml(svc.badge) + "</span>"
        : "";
      var deliverablesHtml = (svc.deliverables || [])
        .map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; })
        .join("");

      var btnText = svc.isApplication ? appCtaLabel : ctaLabel;
      var featuredClass = svc.featured ? " is-featured" : "";
      var detailLinkHtml = "";
      if (LANG === "pt" && svc.slug) {
        var detailLabel = svc.youtubeId ? "Ver página e vídeo →" : "Ver detalhes →";
        detailLinkHtml = '<a href="./' + escapeHtml(svc.slug) + '/" class="text-link row-detail-link">' + detailLabel + "</a>";
      }

      var packPillHtml = "";
      if (svc.includesFullPack) {
        packPillHtml = LANG === "en"
          ? '<p class="row-pack-pill">✦ Includes video recording + PDF + Notion notebook + Guia das Estrelas e-book + exercises</p>'
          : '<p class="row-pack-pill">✦ Inclui vídeo + PDF + Notion + Guia das Estrelas + exercícios criativos</p>';
      }

      return (
        '<article class="editorial-row' + featuredClass + '" data-service-id="' + escapeHtml(svc.id) + '" data-category="' + escapeHtml(svc.category || "all") + '">' +
          '<div class="row-num" aria-hidden="true">' + escapeHtml(svc.num) + "</div>" +
          '<div class="row-body">' +
            '<div class="row-title-line">' +
              '<h3 class="row-title">' + escapeHtml(svc.name) + "</h3>" +
              badgeHtml +
            "</div>" +
            '<div class="row-meta">' + escapeHtml(svc.format) + " • " + escapeHtml(svc.subtitle) + "</div>" +
            '<p class="row-desc">' + escapeHtml(svc.description) + "</p>" +
            packPillHtml +
            (deliverablesHtml ? '<ul class="row-deliverables">' + deliverablesHtml + "</ul>" : "") +
          "</div>" +
          '<div class="row-side">' +
            '<div class="row-price">' + escapeHtml(svc.priceLabel) + "</div>" +
            '<div class="row-side-links">' +
              '<button type="button" class="btn ' + (svc.featured ? "btn-primary" : "btn-dark") + ' btn-sm js-open-service" data-service-id="' + escapeHtml(svc.id) + '">' +
                escapeHtml(btnText) +
              "</button>" +
              detailLinkHtml +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    container.innerHTML = html;
  }

  /* ========================================================================
     6. Filtros por Objetivo (Página de Serviços PT)
     ======================================================================== */
  function initFilters() {
    var filterBar = document.getElementById("service-filters");
    if (!filterBar) return;

    filterBar.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".filter-btn");
      if (!btn) return;
      var filter = btn.getAttribute("data-filter");

      filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });

      document.querySelectorAll("#services-list [data-category]").forEach(function (row) {
        var cat = row.getAttribute("data-category");
        row.hidden = filter !== "all" && cat !== filter;
      });

      track("filter_services", { filter: filter, language: LANG });
    });
  }

  /* ========================================================================
     6b. Lite YouTube Embed (carrega o player apenas ao clicar)
     ======================================================================== */
  function initLiteYouTube() {
    document.querySelectorAll("[data-yt-service]").forEach(function (section) {
      var serviceId = section.getAttribute("data-yt-service");
      var svc = findServiceById(serviceId);
      var heroVideoBtn = document.querySelector(".js-hero-video-cta");

      if (!svc || !svc.youtubeId) {
        section.hidden = true;
        if (heroVideoBtn) heroVideoBtn.hidden = true;
        return;
      }

      var slot = section.querySelector("[data-yt-slot]");
      if (!slot) return;

      var videoId = svc.youtubeId;
      var videoTitle = svc.youtubeTitle || ("Vídeo — " + svc.name);
      var captionEl = section.querySelector("[data-yt-caption]");
      if (captionEl) captionEl.textContent = videoTitle + " — Thaís Aguiar";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "yt-lite";
      btn.setAttribute("aria-label", "Assistir vídeo: " + videoTitle);

      var thumb = document.createElement("img");
      thumb.src = "https://i.ytimg.com/vi/" + encodeURIComponent(videoId) + "/maxresdefault.jpg";
      thumb.alt = videoTitle;
      thumb.loading = "lazy";
      thumb.addEventListener("error", function () {
        if (thumb.src.indexOf("hqdefault.jpg") === -1) {
          thumb.src = "https://i.ytimg.com/vi/" + encodeURIComponent(videoId) + "/hqdefault.jpg";
        }
      });

      var play = document.createElement("span");
      play.className = "yt-play-btn";
      play.setAttribute("aria-hidden", "true");
      play.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';

      btn.appendChild(thumb);
      btn.appendChild(play);

      btn.addEventListener("click", function () {
        var iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
        iframe.title = videoTitle;
        iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        btn.replaceWith(iframe);
        track("play_service_video", {
          service_id: svc.id,
          youtube_id: videoId,
          language: LANG
        });
      });

      slot.innerHTML = "";
      slot.appendChild(btn);
      section.hidden = false;
      if (heroVideoBtn) heroVideoBtn.hidden = false;
    });
  }

  /* ========================================================================
     7. Modal de Reserva / Pix / InfinitePay / Google Calendar / WhatsApp
     ======================================================================== */
  function ensureModal() {
    var existing = document.getElementById("booking-modal");
    if (existing) return existing;

    var wrap = document.createElement("div");
    wrap.id = "booking-modal";
    wrap.className = "modal-backdrop";
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">' +
        '<div class="modal-header">' +
          "<div>" +
            '<span class="modal-eyebrow" id="booking-modal-eyebrow"></span>' +
            '<h2 class="modal-title" id="booking-modal-title"></h2>' +
            '<p class="modal-price-line" id="booking-modal-price"></p>' +
          "</div>" +
          '<button type="button" class="modal-close" id="booking-modal-close" aria-label="' + (LANG === "en" ? "Close dialog" : "Fechar janela") + '">×</button>' +
        "</div>" +
        '<div class="modal-body" id="booking-modal-body"></div>' +
      "</div>";
    document.body.appendChild(wrap);
    return wrap;
  }

  function findServiceById(id) {
    var list = LANG === "en" ? (CFG.SERVICES_EN || []) : (CFG.SERVICES_PT || []);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function renderPtModalBody(svc) {
    var pix = CFG.PIX || {};
    var pixPayload = "";
    var pixQrSvg = "";

    try {
      pixPayload = window.TEARTE_PIX.buildPayload({
        key: pix.key,
        merchantName: pix.merchantName,
        merchantCity: pix.merchantCity,
        amount: svc.amount,
        txid: svc.txid
      });
      pixQrSvg = window.TEARTE_QR.renderSVG(pixPayload, { size: 164, margin: 4, fg: "#200017", bg: "#FFFFFF" });
    } catch (err) {
      pixQrSvg = '<p class="modal-note">Não foi possível gerar o QR Code agora. Use a chave Pix abaixo: <strong>' + escapeHtml(pix.key) + "</strong>.</p>";
    }

    var cardBlock = svc.infinitePayUrl
      ? '<p>Pague no cartão de crédito com opção de parcelamento diretamente pela InfinitePay:</p>' +
        '<a href="' + escapeHtml(svc.infinitePayUrl) + '" target="_blank" rel="noopener" class="btn btn-primary btn-block js-track-infinitepay" data-service-id="' + escapeHtml(svc.id) + '">' +
          "Pagar com Cartão (InfinitePay) — " + escapeHtml(svc.priceLabel) +
        "</a>"
      : '<p>Para pagar no cartão de crédito (com opção de parcelamento via InfinitePay), peça o link imediato no WhatsApp abaixo:</p>' +
        '<a href="' + escapeHtml(buildWhatsAppUrl("Olá! Quero reservar " + svc.name + " (" + svc.priceLabel + ") e gostaria do link de pagamento no cartão (InfinitePay).")) + '" target="_blank" rel="noopener" class="btn btn-dark btn-block js-track-infinitepay" data-service-id="' + escapeHtml(svc.id) + '">' +
          "Pedir link de cartão (InfinitePay) no WhatsApp" +
        "</a>";

    var precheckHtml = svc.requiresCalendar
      ? '<p class="modal-precheck">Quer conferir a agenda antes de pagar? <a href="' + escapeHtml(CFG.GOOGLE_CALENDAR_URL) + '" target="_blank" rel="noopener" class="text-link js-track-calendar" data-service-id="' + escapeHtml(svc.id) + '">Ver horários disponíveis no Google Calendar →</a></p>'
      : "";

    var step2Html = "";
    if (svc.calendarOptional) {
      step2Html =
        '<div class="modal-step">' +
          '<div class="modal-step-title"><span class="modal-step-badge">2</span> Chamada ao vivo (opcional) ou áudio</div>' +
          '<p class="modal-note">' + escapeHtml(svc.calendarNote || "Se preferir chamada ao vivo, escolha seu horário no Google Calendar. Se optar por áudio gravado, basta enviar suas perguntas no WhatsApp.") + "</p>" +
          '<a href="' + escapeHtml(CFG.GOOGLE_CALENDAR_URL) + '" target="_blank" rel="noopener" class="btn btn-outline-dark btn-block js-track-calendar" data-service-id="' + escapeHtml(svc.id) + '">' +
            "Escolher horário no Google Calendar (opcional)" +
          "</a>" +
        "</div>";
    } else if (svc.requiresCalendar) {
      step2Html =
        '<div class="modal-step">' +
          '<div class="modal-step-title"><span class="modal-step-badge">2</span> Escolha seu horário</div>' +
          '<p class="modal-note">Escolha o melhor dia e horário no Google Calendar. <strong>A reserva do horário é confirmada após o envio do comprovante no passo 3.</strong></p>' +
          '<a href="' + escapeHtml(CFG.GOOGLE_CALENDAR_URL) + '" target="_blank" rel="noopener" class="btn btn-outline-dark btn-block js-track-calendar" data-service-id="' + escapeHtml(svc.id) + '">' +
            "Escolher horário no Google Calendar" +
          "</a>" +
        "</div>";
    } else if (svc.isApplication) {
      step2Html =
        '<div class="modal-step">' +
          '<div class="modal-step-title"><span class="modal-step-badge">2</span> Alinhamento das datas</div>' +
          '<p class="modal-note">Por ser um acompanhamento de 4 sessões, combinamos as datas diretamente pelo WhatsApp após uma conversa rápida de alinhamento.</p>' +
        "</div>";
    } else {
      step2Html =
        '<div class="modal-step">' +
          '<div class="modal-step-title"><span class="modal-step-badge">2</span> Formato flexível</div>' +
          '<p class="modal-note">Combinamos o formato diretamente no WhatsApp após a confirmação do pagamento.</p>' +
        "</div>";
    }

    var waMsg = svc.isApplication
      ? "Olá! Tenho interesse na " + svc.name + " (" + svc.priceLabel + "). " + svc.waConfirmHint
      : "Olá! Estou garantindo " + svc.name + " (" + svc.priceLabel + "). Vou enviar o comprovante e os dados abaixo.";

    var step3Num = "3";

    return (
      precheckHtml +
      '<div class="modal-step">' +
        '<div class="modal-step-title"><span class="modal-step-badge">1</span> Escolha como pagar</div>' +
        '<div class="pay-tabs" role="tablist">' +
          '<button type="button" class="pay-tab is-active" data-pay-tab="pix" role="tab" aria-selected="true">Pix (na hora, taxa zero)</button>' +
          '<button type="button" class="pay-tab" data-pay-tab="card" role="tab" aria-selected="false">Cartão (InfinitePay)</button>' +
        "</div>" +
        '<div class="pay-panel" data-pay-panel="pix">' +
          '<div class="pix-box">' +
            '<div class="pix-qr">' + pixQrSvg + "</div>" +
            '<div class="pix-details">' +
              '<p class="pix-meta-line">Valor exato: <strong>' + escapeHtml(formatBRL(svc.amount)) + "</strong></p>" +
              '<p class="pix-meta-line">Chave Pix (e-mail): <strong>' + escapeHtml(pix.key) + "</strong><br>Recebedor: <strong>Thaís Aguiar</strong></p>" +
              '<label class="sr-only" for="pix-copy-input">Código Pix Copia e Cola</label>' +
              '<input id="pix-copy-input" class="pix-code-input" type="text" readonly value="' + escapeHtml(pixPayload) + '" />' +
              '<button type="button" class="btn btn-primary btn-sm btn-block" id="btn-copy-pix">Copiar código Pix</button>' +
              '<span class="copy-feedback" id="pix-copy-feedback" role="status" aria-live="polite"></span>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="pay-panel" data-pay-panel="card" hidden>' +
          '<div class="card-box">' + cardBlock + "</div>" +
        "</div>" +
      "</div>" +
      step2Html +
      '<div class="modal-step">' +
        '<div class="modal-step-title"><span class="modal-step-badge">' + step3Num + "</span> Confirmar no WhatsApp</div>" +
        '<p class="modal-note">' + escapeHtml(svc.waConfirmHint) + "</p>" +
        '<a href="' + escapeHtml(buildWhatsAppUrl(waMsg)) + '" target="_blank" rel="noopener" class="btn btn-primary btn-block js-track-whatsapp" data-service-id="' + escapeHtml(svc.id) + '">' +
          "Enviar comprovante e dados no WhatsApp" +
        "</a>" +
      "</div>" +
      '<p class="modal-guarantee"><strong>Garantia TEARTE:</strong> se nenhum horário da agenda encaixar após o pagamento, remarcamos juntas ou devolvemos 100% do valor. Sessões ao vivo contam com 1 remarcação gratuita com 24h de aviso.</p>'
    );
  }

  function renderEnModalBody(svc) {
    var paymentHtml = svc.checkoutUrl
      ? '<a href="' + escapeHtml(svc.checkoutUrl) + '" target="_blank" rel="noopener" class="btn btn-primary btn-block js-track-infinitepay" data-service-id="' + escapeHtml(svc.id) + '">' +
          "Complete Payment — " + escapeHtml(svc.priceLabel) +
        "</a>"
      : '<p class="modal-note">International payment links (USD via card/PayPal/Wise) are sent directly to keep checkout simple and fast. Request yours below:</p>' +
        '<div class="modal-actions-row">' +
          '<a href="' + escapeHtml(buildWhatsAppUrl(svc.waConfirmHint)) + '" target="_blank" rel="noopener" class="btn btn-primary btn-sm js-track-whatsapp" data-service-id="' + escapeHtml(svc.id) + '">Request payment link (WhatsApp)</a>' +
          '<a href="' + escapeHtml(buildMailtoUrl("TEARTE Booking — " + svc.name + " (" + svc.priceLabel + ")", svc.waConfirmHint)) + '" class="btn btn-outline-dark btn-sm js-track-email" data-service-id="' + escapeHtml(svc.id) + '">Request via Email</a>' +
        "</div>";

    var precheckEn = '<p class="modal-precheck">Want to check availability before paying? <a href="' + escapeHtml(CFG.GOOGLE_CALENDAR_URL) + '" target="_blank" rel="noopener" class="text-link js-track-calendar" data-service-id="' + escapeHtml(svc.id) + '">View available slots on Google Calendar →</a></p>';

    return (
      precheckEn +
      '<div class="modal-step">' +
        '<div class="modal-step-title"><span class="modal-step-badge">1</span> Payment (USD)</div>' +
        paymentHtml +
      "</div>" +
      '<div class="modal-step">' +
        '<div class="modal-step-title"><span class="modal-step-badge">2</span> Schedule &amp; Details</div>' +
        '<p class="modal-note">' + escapeHtml(svc.calendarNote || "") + "</p>" +
        '<a href="' + escapeHtml(CFG.GOOGLE_CALENDAR_URL) + '" target="_blank" rel="noopener" class="btn btn-outline-dark btn-block js-track-calendar" data-service-id="' + escapeHtml(svc.id) + '">' +
          (svc.calendarOptional ? "Pick a time on Google Calendar (optional)" : "Pick a time on Google Calendar") +
        "</a>" +
      "</div>" +
      '<div class="modal-step">' +
        '<div class="modal-step-title"><span class="modal-step-badge">3</span> Share your details</div>' +
        '<p class="modal-note">Send your full name, birth date, exact birth time, and birth city (or your Tarot questions) via WhatsApp or email to confirm your booking.</p>' +
        '<a href="' + escapeHtml(buildWhatsAppUrl(svc.waConfirmHint)) + '" target="_blank" rel="noopener" class="btn btn-dark btn-block js-track-whatsapp" data-service-id="' + escapeHtml(svc.id) + '">' +
          "Confirm on WhatsApp" +
        "</a>" +
      "</div>" +
      '<p class="modal-guarantee"><strong>TEARTE Guarantee:</strong> if no available time slot fits your schedule after payment, we will reschedule together or issue a 100% refund. Live sessions include 1 free reschedule with 24h notice.</p>'
    );
  }

  var lastFocusedEl = null;

  function closeModal() {
    var modal = document.getElementById("booking-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function openServiceModal(serviceId) {
    var svc = findServiceById(serviceId);
    if (!svc) return;

    lastFocusedEl = document.activeElement;
    var modal = ensureModal();
    document.getElementById("booking-modal-eyebrow").textContent =
      LANG === "en" ? "TEARTE • 1:1 Reading" : "TEARTE • Atendimento Individual";
    document.getElementById("booking-modal-title").textContent = svc.name;
    document.getElementById("booking-modal-price").innerHTML =
      "<strong>" + escapeHtml(svc.priceLabel) + "</strong> • " + escapeHtml(svc.format);

    var body = document.getElementById("booking-modal-body");
    body.innerHTML = LANG === "en" ? renderEnModalBody(svc) : renderPtModalBody(svc);

    // Wire tabs
    body.querySelectorAll("[data-pay-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var target = tab.getAttribute("data-pay-tab");
        body.querySelectorAll("[data-pay-tab]").forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        body.querySelectorAll("[data-pay-panel]").forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-pay-panel") !== target;
        });
      });
    });

    // Wire Pix copy button
    var copyBtn = document.getElementById("btn-copy-pix");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var input = document.getElementById("pix-copy-input");
        var feedback = document.getElementById("pix-copy-feedback");
        var value = input ? input.value : "";

        function done() {
          if (feedback) feedback.textContent = "Código Pix copiado!";
          copyBtn.textContent = "Código copiado ✓";
          setTimeout(function () {
            copyBtn.textContent = "Copiar código Pix";
          }, 2600);
          track("copy_pix", { service_id: svc.id, value: svc.amount, currency: "BRL" });
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done).catch(function () {
            if (input) { input.select(); document.execCommand("copy"); }
            done();
          });
        } else {
          if (input) { input.select(); document.execCommand("copy"); }
          done();
        }
      });
    }

    // Wire tracking inside modal
    body.querySelectorAll(".js-track-infinitepay").forEach(function (el) {
      el.addEventListener("click", function () {
        track("click_infinitepay", { service_id: svc.id, value: svc.amount, currency: LANG === "en" ? "USD" : "BRL" });
      });
    });
    body.querySelectorAll(".js-track-calendar").forEach(function (el) {
      el.addEventListener("click", function () {
        track("click_calendar", { service_id: svc.id, language: LANG });
      });
    });
    body.querySelectorAll(".js-track-whatsapp").forEach(function (el) {
      el.addEventListener("click", function () {
        track("click_whatsapp", { service_id: svc.id, value: svc.amount, language: LANG });
      });
    });
    body.querySelectorAll(".js-track-email").forEach(function (el) {
      el.addEventListener("click", function () {
        track("click_email", { service_id: svc.id, language: LANG });
      });
    });

    modal.hidden = false;
    document.body.classList.add("modal-open");
    var closeBtn = document.getElementById("booking-modal-close");
    if (closeBtn) closeBtn.focus();

    track("view_service", {
      content_name: svc.name,
      content_ids: [svc.id],
      value: svc.amount,
      currency: LANG === "en" ? "USD" : "BRL",
      language: LANG
    });
  }

  function initModalListeners() {
    document.addEventListener("click", function (ev) {
      var opener = ev.target.closest(".js-open-service");
      if (opener) {
        ev.preventDefault();
        openServiceModal(opener.getAttribute("data-service-id"));
        return;
      }
      if (ev.target.id === "booking-modal-close" || ev.target.id === "booking-modal") {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeModal();
    });
  }

  function initCouponCopy() {
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".js-copy-coupon");
      if (!btn) return;
      var code = btn.getAttribute("data-coupon") || (CFG.LINKS && CFG.LINKS.cicloCriadorCoupon) || "PRIMEIRAS10";
      var feedbackId = btn.getAttribute("data-feedback-id");
      var feedback = feedbackId ? document.getElementById(feedbackId) : null;
      var originalLabel = btn.getAttribute("data-original-label") || btn.textContent;
      if (!btn.getAttribute("data-original-label")) btn.setAttribute("data-original-label", originalLabel);

      function done() {
        btn.textContent = "Cupom " + code + " copiado ✓";
        if (feedback) feedback.textContent = "Cole " + code + " no campo 'Tem um cupom de desconto?' na Hotmart.";
        track("copy_coupon", { coupon: code, language: LANG });
        setTimeout(function () {
          btn.textContent = originalLabel;
        }, 3000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(done);
      } else {
        var tmp = document.createElement("textarea");
        tmp.value = code;
        tmp.setAttribute("readonly", "");
        tmp.style.position = "absolute";
        tmp.style.left = "-9999px";
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand("copy"); } catch (_e) {}
        document.body.removeChild(tmp);
        done();
      }
    });
  }

  /* ========================================================================
     Init
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", function () {
    initAnalytics();
    initMobileMenu();
    hydrateDynamicLinks();
    renderServicesList();
    initLiteYouTube();
    initFilters();
    initModalListeners();
    initCouponCopy();

    // Permitir abrir um serviço direto via hash (#servico=consulta-1h)
    var hash = window.location.hash || "";
    var match = hash.match(/servico=([a-z0-9-]+)/i);
    if (match && findServiceById(match[1])) {
      openServiceModal(match[1]);
    }
  });
})();
