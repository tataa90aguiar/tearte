/**
 * CONFIGURAÇÃO CENTRAL — SITE OFICIAL TEARTE (PT / EN)
 *
 * Para atualizar links futuros sem mexer no layout:
 * 1. InfinitePay (cartão PT): cole o link dentro de `infinitePayUrl` de cada serviço.
 * 2. Checkout Internacional (USD): cole o link dentro de `checkoutUrl` de cada serviço em SERVICES_EN.
 * 3. Planner EN / Ciclo Criador / Substack: atualize os campos em `LINKS`.
 */
window.TEARTE_SITE_CONFIG = {
  BRAND_NAME: "TEARTE",
  META_PIXEL_ID: "1529954098946861",
  GA4_ID: "G-94EK028DNR",
  WHATSAPP_NUMBER: "5511986358824",
  GOOGLE_CALENDAR_URL: "https://calendar.app.google/5zRSAjLqL4wmq7xG7",
  CONTACT_EMAIL: "contato@tearteastrologia.com.br",

  PIX: {
    key: "astrologathais@jim.com",
    merchantName: "THAIS AGUIAR",
    merchantCity: "SAO PAULO"
  },

  LINKS: {
    plannerPtPage: "https://planner.tearteastrologia.com.br/",
    plannerPtCheckout: "https://pay.hotmart.com/B109033269P",
    plannerEnPage: "https://planner.tearteastrologia.com.br/en/",
    plannerEnCheckout: "",
    cicloCriadorUrl: "https://tearteastrologia.com.br/ciclo-criador/",
    cicloCriadorCheckout: "https://pay.hotmart.com/E107999587X?off=agc4wpbw",
    cicloCriadorCoupon: "PRIMEIRAS10",
    newsletterFormAction: "https://33a387c1.sibforms.com/serve/MUIFAIuYfrdWl_iZOy69IRJcJ0Z1-SY1YaEU3wXbo3xf6mlY54SCYo-x8Kb7GskAsefbfV76_mNABv2WhoF3jdIC6tgoFnUpWHgUWdsK7VDyzk6XKvj8IbaGPHbpSG9iC8sOScu8jdt-6LFsvYdWImxdKGxBHIpMAKZCEmkCmRNCI3T611cUCcI7ej9WLbHE1bt6pbYM8S4_PXRn",
    substackUrl: "",
    instagram: "https://www.instagram.com/tearte.astrologia/",
    threads: "https://www.threads.net/@tearteastrologia",
    facebook: "https://www.facebook.com/search/top?q=Tearte%20Astrologia"
  },

  SERVICES_PT: [
    {
      id: "tarot-2027",
      slug: "tarot-2027",
      num: "01",
      name: "Leitura de Tarot 2027",
      subtitle: "Clareza prática para escolhas e direção do ano",
      amount: 98.00,
      priceLabel: "R$ 98",
      format: "Áudio gravado ou chamada ao vivo + fotos da tiragem",
      category: "direcao",
      featured: false,
      badge: "",
      includesFullPack: false,
      requiresCalendar: true,
      calendarOptional: true,
      calendarNote: "Se preferir chamada ao vivo, escolha seu horário no Google Calendar. Se optar por entrega em áudio gravado, basta enviar suas perguntas no WhatsApp.",
      isApplication: false,
      txid: "TEARTETAROT27",
      infinitePayUrl: "",
      youtubeId: "",
      youtubeTitle: "",
      description: "Uma leitura direta e estruturada para enxergar prioridades, tensões e caminhos reais do seu ciclo em 2027. Você escolhe o formato: áudio gravado ou chamada ao vivo (com gravação) + fotos da tiragem.",
      deliverables: [
        "Áudio gravado completo OU chamada ao vivo (com gravação)",
        "Fotos da tiragem enviadas no WhatsApp",
        "Clareza prática sobre prioridades, escolhas e próximos passos em 2027"
      ],
      waConfirmHint: "Envie seu nome completo, data de nascimento, comprovante do pagamento, se prefere áudio ou chamada ao vivo (com o horário escolhido) e as perguntas/temas para o Tarot."
    },
    {
      id: "consulta-1h",
      slug: "consulta-mapa-natal",
      num: "02",
      name: "Consulta Online 1h",
      subtitle: "Mapa Natal ou Previsão 2027 + 3 perguntas no Tarot",
      amount: 149.00,
      priceLabel: "R$ 149",
      format: "Ao vivo (online) • 1 hora",
      category: "mapa",
      featured: true,
      badge: "Mais procurada",
      includesFullPack: true,
      requiresCalendar: true,
      calendarOptional: false,
      isApplication: false,
      txid: "TEARTECONS1H",
      infinitePayUrl: "",
      youtubeId: "iMMVXjhGRSw",
      youtubeTitle: "Astrologia para criadoras: o mapa natal como ferramenta de autocriação",
      description: "O encontro mais completo para quem quer visão imediata e aplicável. Investigamos seu Mapa Natal ou os trânsitos de 2027 com linguagem simbólica clara e encerramos com 3 perguntas objetivas no Tarot.",
      deliverables: [
        "Sessão individual ao vivo (1h) por videochamada + gravação em vídeo",
        "Leitura prática do Mapa Natal ou Previsão 2027 + 3 perguntas diretas no Tarot",
        "Pacote completo incluso: gravação em vídeo + PDF + caderno no Notion + e-book Guia das Estrelas + exercícios criativos"
      ],
      waConfirmHint: "Envie seu nome completo, comprovante do pagamento, horário escolhido no Google Calendar, data/hora/cidade de nascimento e suas 3 perguntas para o Tarot."
    },
    {
      id: "revolucao-solar",
      slug: "revolucao-solar",
      num: "03",
      name: "Revolução Solar",
      subtitle: "Panorama estratégico dos próximos 12 meses",
      amount: 198.00,
      priceLabel: "R$ 198",
      format: "Ao vivo (online) • 1h30",
      category: "mapa",
      featured: false,
      badge: "",
      includesFullPack: true,
      requiresCalendar: true,
      calendarOptional: false,
      isApplication: false,
      txid: "TEARTEREVSOL",
      infinitePayUrl: "",
      youtubeId: "8KsBvroFLwY",
      youtubeTitle: "Revolução Solar: Os 4 Pilares que Definem o Seu Ano",
      description: "O mapa do seu ano pessoal, válido de um aniversário ao outro. Organiza prioridades, janelas de movimento, desafios e aprendizados centrais para você planejar projetos e rotina no ritmo certo.",
      deliverables: [
        "Sessão individual ao vivo (1h30) por videochamada + gravação em vídeo",
        "Análise completa da Revolução Solar + trânsitos do ano pessoal",
        "Pacote completo incluso: gravação em vídeo + PDF + caderno no Notion + e-book Guia das Estrelas + exercícios criativos"
      ],
      waConfirmHint: "Envie seu nome completo, comprovante do pagamento, horário escolhido no Google Calendar, data/hora/cidade de nascimento e a cidade onde passou (ou vai passar) o último aniversário."
    },
    {
      id: "sinastria",
      slug: "sinastria",
      num: "04",
      name: "Sinastria",
      subtitle: "Relações, sociedades e parcerias criativas",
      amount: 222.00,
      priceLabel: "R$ 222",
      format: "Ao vivo (online) • 2 horas",
      category: "relacoes",
      featured: false,
      badge: "",
      includesFullPack: true,
      requiresCalendar: true,
      calendarOptional: false,
      isApplication: false,
      txid: "TEARTESINAST",
      infinitePayUrl: "",
      youtubeId: "lu62iuOVhl4",
      youtubeTitle: "7 razões para fazer Sinastria (O mapa da relação)",
      description: "A leitura comparada entre dois mapas (parceria afetiva, sociedade ou conexão criativa). Mostra pontos naturais de fluidez, onde surgem ruídos de comunicação e quais acordos sustentam a relação.",
      deliverables: [
        "Sessão ao vivo (2h) — individual ou com as duas pessoas",
        "Comparação prática de ritmos, valores, acordos e linguagem afetiva/criativa",
        "Pacote completo incluso: gravação em vídeo + PDF + caderno no Notion + e-book Guia das Estrelas + exercícios criativos"
      ],
      waConfirmHint: "Envie o comprovante do pagamento, horário escolhido no Google Calendar e os dados completos de nascimento (data, hora e cidade) das duas pessoas."
    },
    {
      id: "consultoria-criadora",
      slug: "consultoria-criadora",
      num: "05",
      name: "Consultoria Criadora",
      subtitle: "Acompanhamento de 4 sessões + Mapa da Identidade Criadora",
      amount: 498.00,
      priceLabel: "R$ 498",
      format: "4 sessões + Mapa da Identidade Criadora",
      category: "criacao",
      featured: false,
      badge: "Sob conversa inicial",
      includesFullPack: true,
      requiresCalendar: false,
      calendarOptional: false,
      isApplication: true,
      txid: "TEARTECONSCRI",
      infinitePayUrl: "",
      youtubeId: "",
      youtubeTitle: "",
      description: "Processo estruturado para mulheres que vivem da própria agenda e querem organizar identidade criadora, voz, ritmo de trabalho e projetos autorais usando o mapa astral como bússola prática.",
      deliverables: [
        "4 sessões individuais de acompanhamento e estruturação + Mapa da Identidade Criadora",
        "Plano de ação alinhado ao seu ritmo e calendário",
        "Pacote completo incluso: gravação em vídeo + PDF + caderno no Notion + e-book Guia das Estrelas + exercícios criativos"
      ],
      waConfirmHint: "Conte brevemente o momento dos seus projetos criativos e envie o comprovante (se já tiver concluído o pagamento) ou peça para alinharmos as datas antes de reservar."
    }
  ],

  SERVICES_EN: [
    {
      id: "tarot-en",
      num: "01",
      name: "Tarot Reading 2027",
      subtitle: "Focused clarity for your choices, timing, and next steps",
      amount: 55.00,
      priceLabel: "US$ 55",
      format: "Live Call or Recorded Audio + Spread Photos",
      featured: false,
      badge: "",
      includesFullPack: false,
      requiresCalendar: true,
      calendarOptional: true,
      calendarNote: "If you prefer a live online call, choose a slot on Google Calendar below. For recorded audio delivery, simply share your questions via WhatsApp or email.",
      checkoutUrl: "",
      description: "A clear, grounded Tarot reading designed to surface your real priorities, blind spots, and practical options for 2027. Delivered as a live call (recorded) or recorded audio — plus photos of your spread.",
      deliverables: [
        "Recorded audio OR live online call recording",
        "Photos of your Tarot spread",
        "Grounded, non-deterministic guidance for priorities and timing in 2027"
      ],
      waConfirmHint: "Hi Thaís! I'd like to book the Tarot Reading 2027 (US$ 55). Please send the payment link so I can confirm my reading."
    },
    {
      id: "birth-chart-en",
      num: "02",
      name: "Birth Chart Reading",
      subtitle: "Your natal chart translated into a practical creative compass",
      amount: 77.00,
      priceLabel: "US$ 77",
      format: "1h Live Online Session + Full Study Pack",
      featured: true,
      badge: "Most Popular",
      includesFullPack: true,
      requiresCalendar: true,
      calendarOptional: false,
      calendarNote: "Pick your preferred time slot on Google Calendar — times are automatically converted to your local timezone.",
      checkoutUrl: "",
      description: "A one-hour live session translating your birth chart into a structured, practical guide for how you think, decide, create, and manage your energy. Astrology as a tool for clarity, never a fixed sentence.",
      deliverables: [
        "1-hour live 1:1 online video session + full video recording",
        "Reading PDF + Notion study notebook with your detailed birth chart",
        "Guia das Estrelas e-book + practical creative exercises"
      ],
      waConfirmHint: "Hi Thaís! I'd like to book the Birth Chart Reading (US$ 77). Please send the payment link so I can confirm my session."
    }
  ]
};
