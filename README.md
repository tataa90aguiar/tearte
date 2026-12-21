# TEARTE — Site Oficial (PT / EN)

Site oficial da **TEARTE**, escola de criadores com base na astrologia prática, minimalista e estruturada.

## Estrutura
- `index.html` — Home (PT)
- `servicos/index.html` — Serviços e atendimentos individuais (PT) com Pix (QR Code + Copia e Cola dinâmico), InfinitePay, Google Calendar e WhatsApp
- `en/index.html` — Home (EN)
- `en/services/index.html` — Services (EN)
- `config.js` — Arquivo único de configuração (chaves Pix, links da InfinitePay, Hotmart, Google Calendar, WhatsApp, Meta Pixel e GA4)
- `assets/css/styles.css` — Sistema visual oficial TEARTE (Constituição v1.1.0)
- `assets/js/pix-brcode.js` — Gerador oficial BR Code EMVCo (Pix) com CRC-16/CCITT-FALSE
- `assets/js/qrcode-svg.js` — Gerador vetorial de QR Code em SVG sem dependências externas (ISO/IEC 18004, ECC Level M)
- `assets/js/main.js` — Navegação mobile, filtros, modal de pagamento/agendamento e rastreamento (Meta Pixel + GA4)

## Como atualizar links rápidos
Edite apenas o arquivo `config.js`:
- `SERVICES_PT[i].infinitePayUrl` — cole o link de pagamento no cartão (InfinitePay) de cada serviço.
- `SERVICES_EN[i].checkoutUrl` — cole o link de checkout internacional em USD (Hotmart Global, PayPal ou Wise).
- `LINKS.plannerEnCheckout` — cole o link de checkout em USD de *The 2027 Sky*.
- `LINKS.cicloCriadorUrl` — cole o link do curso *Ciclo Criador* na Hotmart.
- `LINKS.substackUrl` — cole a URL do Substack na Onda 2.
