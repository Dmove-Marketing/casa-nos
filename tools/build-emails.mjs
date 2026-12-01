// Gera os HTMLs de e-mail marketing da CasaNós (pasta emails/) no visual das LPs.
// Uso: node tools/build-emails.mjs
// Layout em tabelas + estilos inline (Gmail/Outlook), botão "à prova de Outlook" (VML),
// fontes do site com fallback de sistema. Imagens em JPG/PNG no CDN (WebP falha no Outlook).
import { mkdirSync, writeFileSync } from 'node:fs';

const CDN = 'https://media.dmove.com.br/clients/casa-nos';
const FOTOS = `${CDN}/photos`;
const INSTAGRAM = 'https://www.instagram.com/casanos.oficial/';
const SITE = 'https://casanos.com.br/';
// Link de descadastro. A VOE (01/12/2026) não tem variável de descadastro no editor de templates;
// vazio = o rodapé sai sem o link. Preencha com a URL/merge tag quando houver.
const DESCADASTRO = '';

const C = {
  nevoa: '#F4ECE1', papel: '#FBF7F1', borda: '#E2D6C4', rubi: '#882424', vinho: '#3E1212',
  mostarda: '#D39600', texto: '#41433F', suave: '#6E6D66',
};
const F_TITULO = "'Franie','Helvetica Neue',Helvetica,Arial,sans-serif";
const F_TEXTO = "'Clarity City','Helvetica Neue',Helvetica,Arial,sans-serif";

const utm = (url, campanha) => `${url}${url.includes('?') ? '&' : '?'}utm_source=voe&utm_medium=email&utm_campaign=${campanha}`;

// ---------- blocos ----------
const p = (txt) =>
  `<p style="margin:0 0 20px;font-family:${F_TEXTO};font-size:16px;line-height:27px;font-weight:300;color:${C.texto};">${txt}</p>`;

const destaque = (txt) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 26px;">
  <tr>
    <td width="2" style="background:${C.mostarda};width:2px;font-size:0;line-height:0;">&nbsp;</td>
    <td style="padding:4px 0 4px 20px;font-family:${F_TITULO};font-size:21px;line-height:29px;font-weight:300;color:${C.rubi};">${txt}</td>
  </tr>
</table>`;

const lista = (itens) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px;">
${itens.map((t) => `  <tr>
    <td width="22" valign="top" style="padding:10px 0 0;"><div style="width:7px;height:7px;background:${C.mostarda};font-size:0;line-height:0;">&nbsp;</div></td>
    <td style="padding:0 0 8px;font-family:${F_TEXTO};font-size:16px;line-height:26px;font-weight:300;color:${C.texto};">${t}</td>
  </tr>`).join('\n')}
</table>`;

const botao = (rotulo, href) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:14px auto 8px;">
  <tr>
    <td align="center" bgcolor="${C.rubi}" style="border-radius:999px;">
      <!--[if mso]>
      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${href}" style="height:52px;v-text-anchor:middle;width:400px;" arcsize="50%" stroke="f" fillcolor="${C.rubi}">
        <w:anchorlock/>
        <center style="color:${C.papel};font-family:Arial,sans-serif;font-size:13px;font-weight:bold;letter-spacing:2px;">${rotulo.toUpperCase()}</center>
      </v:roundrect>
      <![endif]-->
      <!--[if !mso]><!-->
      <a class="botao" href="${href}" target="_blank" style="display:inline-block;padding:19px 34px;border-radius:999px;background:${C.rubi};color:${C.papel};font-family:${F_TEXTO};font-size:13px;line-height:14px;font-weight:500;letter-spacing:2px;text-transform:uppercase;text-decoration:none;">${rotulo}</a>
      <!--<![endif]-->
    </td>
  </tr>
</table>`;

const assinatura = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:40px 0 0;">
  <tr><td style="border-top:1px solid ${C.borda};font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr>
    <td align="center" style="padding:28px 0 0;font-family:${F_TEXTO};font-size:14px;line-height:23px;font-weight:300;color:${C.suave};">
      <span style="display:block;margin:0 0 6px;font-family:${F_TITULO};font-size:28px;line-height:32px;font-weight:400;color:${C.rubi};">CasaNós</span>
      Receber, celebrar e amar.<br>
      Tradição que acolhe. Leveza que encanta. Paixão que transforma.<br>
      Raízes em Valinhos desde 1983.
    </td>
  </tr>
</table>`;

// ---------- página ----------
function email({ arquivo, assunto, preheader, imagem, alt, corpo, cta }) {
  const html = `<!doctype html>
<html lang="pt-BR" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${assunto}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
  @font-face{font-family:'Franie';src:url('${CDN}/fonts/Franie-Light.woff2') format('woff2');font-weight:300;font-style:normal}
  @font-face{font-family:'Franie';src:url('${CDN}/fonts/Franie-Regular.woff2') format('woff2');font-weight:400;font-style:normal}
  @font-face{font-family:'Clarity City';src:url('${CDN}/fonts/ClarityCity-Light.woff2') format('woff2');font-weight:300;font-style:normal}
  @font-face{font-family:'Clarity City';src:url('${CDN}/fonts/ClarityCity-Medium.woff2') format('woff2');font-weight:500;font-style:normal}
  body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  table,td{mso-table-lspace:0;mso-table-rspace:0}
  img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic}
  a{color:${C.rubi}}
  a.botao:hover{background:#6B1A1A !important}
  @media (max-width:620px){
    .moldura{padding:20px 10px !important}
    .conteudo{padding:36px 24px 40px !important}
    .titulo{font-size:27px !important;line-height:33px !important}
    .botao{padding:17px 24px !important;font-size:12px !important;letter-spacing:1.5px !important}
    .rodape{padding:30px 22px !important}
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.nevoa};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preheader}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.nevoa}" style="background:${C.nevoa};">
  <tr>
    <td align="center" class="moldura" style="padding:36px 16px;">
      <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
        <!-- logo -->
        <tr>
          <td align="center" style="padding:0 0 28px;">
            <a href="${INSTAGRAM}" target="_blank"><img src="${FOTOS}/email-logo-rubi.png" width="40" height="81" alt="CasaNós" style="display:block;width:40px;height:81px;"></a>
          </td>
        </tr>
        <!-- foto -->
        <tr>
          <td style="font-size:0;line-height:0;">
            <img src="${FOTOS}/${imagem}" width="600" alt="${alt}" style="display:block;width:100%;max-width:600px;height:auto;border-radius:18px 18px 0 0;">
          </td>
        </tr>
        <!-- conteúdo -->
        <tr>
          <td class="conteudo" bgcolor="${C.papel}" style="background:${C.papel};padding:48px 56px 52px;border-radius:0 0 18px 18px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="padding:0 0 18px;"><img src="${FOTOS}/email-onda.png" width="58" height="35" alt="" style="display:block;width:58px;height:35px;"></td>
              </tr>
              <tr>
                <td align="center" style="padding:0 0 34px;">
                  <h1 class="titulo" style="margin:0;font-family:${F_TITULO};font-size:32px;line-height:39px;font-weight:300;color:${C.rubi};">${assunto}</h1>
                </td>
              </tr>
              <tr>
                <td>
${corpo}
${botao(cta.rotulo, cta.href)}
${assinatura}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- rodapé -->
        <tr><td style="height:20px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr>
          <td class="rodape" align="center" bgcolor="${C.vinho}" style="background:${C.vinho};padding:34px 40px;border-radius:18px;font-family:${F_TEXTO};font-size:13px;line-height:21px;font-weight:300;color:#D9C9C1;">
            <img src="${FOTOS}/email-logo-claro.png" width="30" height="61" alt="CasaNós" style="display:block;width:30px;height:61px;margin:0 auto 18px;">
            Rua Dr. Antônio Bento Ferraz, 500<br>Bairro&nbsp;Dois&nbsp;Córregos · Valinhos&nbsp;–&nbsp;SP · CEP&nbsp;13278-160<br>
            <a href="${INSTAGRAM}" target="_blank" style="color:${C.papel};text-decoration:none;">@casanos.oficial</a>
            <span style="display:block;margin:18px 0 0;font-size:12px;line-height:19px;color:#B9A79E;">Você recebeu este e-mail porque demonstrou interesse na CasaNós.${DESCADASTRO ? `<br><a href="${DESCADASTRO}" target="_blank" style="color:#B9A79E;text-decoration:underline;">Não quero mais receber estes e-mails</a>` : ''}</span>
          </td>
        </tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr>
</table>
</body>
</html>
`;
  mkdirSync('emails', { recursive: true });
  writeFileSync(`emails/${arquivo}`, html);
  console.log(`emails/${arquivo} (${(html.length / 1024).toFixed(1)} KB)`);
}

// ---------- conteúdo (Google Doc "E-mail marketing | CASANÓS") ----------
email({
  arquivo: 'casanos-email-1.html',
  assunto: 'Um lugar com história. Um novo capítulo está prestes a começar.',
  preheader: 'Existem lugares que carregam histórias muito antes de receber uma celebração.',
  imagem: 'email-1-casa.jpg',
  alt: 'Fachada amarela da CasaNós ao entardecer, com uma longa mesa posta, flores e velas',
  corpo: [
    p('Existem lugares que carregam histórias muito antes de receber uma celebração. Lugares onde o tempo passa entre encontros, memórias compartilhadas e momentos que atravessam gerações.'),
    p('A CasaNós nasceu de uma história assim.'),
    p('Em Valinhos, no interior de São Paulo, uma propriedade familiar preserva suas raízes desde 1983. Ao longo dos anos, a natureza, os encontros e o valor de estar junto construíram a essência desse lugar.'),
    p('Agora, essa história ganha um novo capítulo pelas mãos de Mariana Vieira Parada e Bruno Guimarães, que compartilham o desejo de transformar a propriedade em um espaço onde os momentos mais especiais da vida possam ser celebrados.'),
    p('Assim nasce a CasaNós: um espaço de celebrações e eventos, dedicado a casamentos, bodas, encontros sociais e corporativos, onde a natureza, a gastronomia afetiva e a arte de receber se encontram.'),
    p('Mais do que um espaço para eventos, a CasaNós nasce de um propósito: acolher com carinho, valorizar os encontros e fazer com que cada pessoa se sinta verdadeiramente bem-vinda.'),
    destaque('É dessa essência que vem nossa assinatura: receber, celebrar e amar.'),
    p('Há muito sendo preparado por aqui. Cenários que encantam, detalhes que surpreendem e experiências que desejamos tornar inesquecíveis.'),
    p('Em breve, abriremos nossas portas para novas histórias.'),
    p('E talvez uma delas seja a sua.'),
    p('Convidamos você a acompanhar os próximos capítulos dessa história que está apenas começando.'),
  ].join('\n'),
  cta: { rotulo: 'Acompanhe o nascimento da CasaNós', href: INSTAGRAM },
});

email({
  arquivo: 'casanos-email-2.html',
  assunto: 'Imagine viver momentos especiais em um lugar assim...',
  preheader: 'Existem encontros que merecem cenários especiais.',
  imagem: 'email-2-lago.jpg',
  alt: 'Cerimônia montada à beira do lago ao entardecer, com arco de flores brancas e o coreto ao fundo',
  corpo: [
    p('Existem encontros que merecem cenários especiais. Uma troca de votos, uma celebração em família, uma conquista profissional ou um encontro entre pessoas que compartilham um propósito.'),
    p('Mais do que receber um evento, o espaço escolhido tem o poder de transformar a maneira como cada experiência será vivida e lembrada.'),
    p('Inserida em uma propriedade familiar de 40 mil m², com aproximadamente 15 mil m² dedicados a celebrações e eventos, a CasaNós reúne diferentes ambientes onde a natureza e a arquitetura se integram para criar experiências especiais.'),
    p('Entre nossos cenários, estão:'),
    lista([
      'Jardim para cerimônias ao ar livre;',
      'Lago com coreto;',
      'Pergolado e capela;',
      'Salão climatizado, com capacidade para até 100 convidados sentados;',
      'Área externa coberta de 200 m²;',
      'Área da piscina, com possibilidades para lounges e momentos de convivência;',
      'Fireplace, um convite à conexão, às boas conversas e aos encontros ao redor do fogo.',
    ]),
    p('A CasaNós foi concebida para receber eventos de até 120 convidados, com ambientes versáteis que permitem diferentes configurações para casamentos, bodas, celebrações sociais e experiências corporativas.'),
    p('E a experiência também passa pela gastronomia. Sob a assinatura do Chef Lucas Vieira, a proposta valoriza uma cozinha autoral e afetiva, com influências portuguesas e espanholas. Os cardápios são construídos em conjunto com os anfitriões, considerando suas preferências e a identidade de cada evento.'),
    p('Tudo isso em Valinhos, a aproximadamente uma hora de São Paulo e próximo a Campinas e Vinhedo, em uma localização que combina a tranquilidade do interior com a facilidade de acesso.'),
    p('Imagine celebrar uma união cercada pela natureza, reunir pessoas especiais, inspirar sua equipe em um cenário diferente ou brindar às conquistas da sua empresa.'),
    destaque('Há encontros que merecem mais do que um espaço. Merecem uma experiência.'),
    p('Em breve, a CasaNós abrirá suas portas para receber todos esses momentos.'),
  ].join('\n'),
  cta: { rotulo: 'Descubra mais sobre a CasaNós', href: INSTAGRAM },
});

email({
  arquivo: 'casanos-email-3.html',
  assunto: 'Sua história pode começar na CasaNós',
  preheader: 'A partir de 10 de janeiro de 2027, estaremos disponíveis para receber os primeiros visitantes.',
  imagem: 'email-3-cerimonia.jpg',
  alt: 'Cerimônia de casamento no jardim, com corredor de flores brancas, palmeiras e a capela amarela ao fundo',
  corpo: [
    p('Toda história especial merece um lugar onde possa começar a ganhar forma.'),
    p('Depois de apresentar nossa essência e compartilhar um pouco dos ambientes e diferenciais da CasaNós, chegou o momento de dar um novo passo: convidar você a descobrir nossa casa de perto.'),
    p('Com inauguração prevista para fevereiro de 2027, a CasaNós está se preparando para receber casamentos, bodas, celebrações sociais e eventos corporativos em uma propriedade cercada pela natureza, com ambientes integrados, gastronomia autoral e uma história familiar que atravessa gerações.'),
    p('A partir de <strong style="font-weight:500;color:' + C.rubi + ';">10 de janeiro de 2027</strong>, estaremos disponíveis para receber os primeiros visitantes e apresentar nossa casa.'),
    p('Será uma oportunidade para conhecer nossos cenários, descobrir as possibilidades de cada ambiente e imaginar como esse lugar pode transformar seu próximo evento em uma experiência memorável.'),
    destaque('Nossa agenda de eventos para 2027 já está aberta.'),
    p('Se você está planejando um casamento, uma renovação de votos, uma celebração especial, um encontro empresarial, uma experiência de integração para sua equipe ou uma comemoração corporativa, este é o momento de conhecer a CasaNós.'),
    p('Queremos conhecer seus planos e apresentar as possibilidades que estamos preparando para recebê-lo.'),
    p('As próximas histórias da nossa casa começam com você.'),
    p('Será um prazer receber você.'),
  ].join('\n'),
  cta: { rotulo: 'Quero agendar minha visita', href: utm(SITE, 'email-3-visita') + '#contato' },
});
