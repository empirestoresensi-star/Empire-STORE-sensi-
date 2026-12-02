
const TIKTOK = "https://www.tiktok.com/@empire.sensi0";
const PUB = {"kty":"EC","x":"2ydYaN5RPTt5Z1jCKMReDM_WbbXEGEz1nlkGLQhvmxo","y":"E5Y26V1k3QHsrA90dZAw-NbVpxSVbn3bLHoctPucUk8","crv":"P-256"};

const $ = id => document.getElementById(id);
$('semjs').hidden = true;
const load = (k,d) => { try { return JSON.parse(localStorage.getItem('ess_'+k)) ?? d } catch { return d } };
const save = (k,v) => { try { localStorage.setItem('ess_'+k, JSON.stringify(v)) } catch {} };

document.querySelectorAll('nav button').forEach((b,i,all) => b.onclick = () => {
  all.forEach(x => { x.setAttribute('aria-selected', x === b); $(x.dataset.s).hidden = x !== b });
  if (b.dataset.s === 's2') premium(); if (b.dataset.s === 's3') vipView(); scrollTo(0,0);
});

async function copiar(texto, campo) {
  try { await navigator.clipboard.writeText(texto); return true }
  catch { if (campo) { campo.focus(); campo.select() } return false }
}
document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
  const t = b.textContent, el = $(b.dataset.copy);
  b.textContent = await copiar(el.value, el) ? 'Copiado' : 'Segure no texto para copiar';
  setTimeout(() => b.textContent = t, 2000);
});

// ---- Sensi (escala 0 a 200) ----
const NOMES = ['Geral','Ponto vermelho','Mira 2x','Mira 4x','Mira AWM','Olhadinha'];
const BASE = [170,160,150,140,90,130];
const clamp = n => Math.max(0, Math.min(200, Math.round(n)));
let cfg = load('cfg', null), atual = load('sensi', null);
function calcular(c) {
  const d = Number(c.ram) + Number(c.hz) - (c.marca.startsWith('Apple') ? 6 : 0);
  return BASE.map(v => clamp(v + d));
}
const linhas = a => a.map((v,i) => `<div class="row"><span>${NOMES[i]}</span><span>${v}</span></div>`).join('');
function mostrar() {
  if (!cfg || !atual) return;
  $('res').hidden = false; $('rtit').textContent = cfg.marca + ' ' + cfg.modelo; $('vals').innerHTML = linhas(atual);
}
$('f').onsubmit = e => {
  e.preventDefault();
  if (!$('modelo').value.trim()) return $('modelo').focus();
  cfg = {marca:$('marca').value, modelo:$('modelo').value.trim(), ram:$('ram').value, hz:$('hz').value};
  atual = calcular(cfg); save('cfg',cfg); save('sensi',atual); mostrar(); $('m0').textContent = '';
  $('res').scrollIntoView({behavior:'smooth'});
};
$('mira').innerHTML = NOMES.map((n,i) => `<option value="${i}">${n}</option>`).join('') + '<option value="todas">Todas de uma vez</option>';
document.querySelectorAll('[data-adj]').forEach(b => b.onclick = () => {
  const m = $('mira').value, d = Number(b.dataset.adj);
  atual = atual.map((v,i) => m === 'todas' || Number(m) === i ? clamp(v + d) : v); save('sensi',atual); mostrar();
  $('m0').textContent = m === 'todas' ? 'Todos os valores foram ajustados.' : `${NOMES[m]}: agora ${atual[m]}.`;
});
$('copiaS').onclick = async () => {
  const t = `Empire Store Sensi - ${cfg.marca} ${cfg.modelo}\n` + atual.map((v,i) => NOMES[i]+': '+v).join('\n');
  $('m0').textContent = await copiar(t) ? 'Sensi copiada.' : 'Não deu para copiar. Tire um print.';
};

// ---- Gerador avançado ----
for (const k of ['marca','ram','hz']) { $('a'+k).innerHTML = $(k).innerHTML; $('a'+k).value = $(k).value }
const ESTILOS = {capa:[5,8,5,0,0,0], rush:[10,5,0,0,0,10], longe:[0,0,-3,-8,-10,-5]};
let avancada = '';
$('fa').onsubmit = e => {
  e.preventDefault();
  if (!$('amodelo').value.trim()) return $('amodelo').focus();
  cfg = {marca:$('amarca').value, modelo:$('amodelo').value.trim(), ram:$('aram').value, hz:$('ahz').value};
  atual = calcular(cfg).map((v,i) => clamp(v + ESTILOS[$('estilo').value][i] + Number($('prob').value)));
  save('cfg',cfg); save('sensi',atual); $('res').hidden = true;
  avancada = `Empire Store Sensi - ${cfg.marca} ${cfg.modelo}\n` + atual.map((v,i) => NOMES[i]+': '+v).join('\n');
  $('ares').hidden = false; $('atit').textContent = cfg.marca + ' ' + cfg.modelo; $('avals').innerHTML = linhas(atual); $('m4').textContent = '';
  $('ares').scrollIntoView({behavior:'smooth'});
};
$('acopia').onclick = async () => { $('m4').textContent = await copiar(avancada) ? 'Sensi copiada.' : 'Não deu para copiar. Tire um print.' };

// ---- Gerador de DPI ----
for (const k of ['marca']) { $('d'+k).innerHTML = $(k).innerHTML }
const dpr = window.devicePixelRatio || 1;
const pw = Math.round(Math.min(screen.width, screen.height) * dpr), ph = Math.round(Math.max(screen.width, screen.height) * dpr);
const dpiAtual = Math.round(dpr * 160);
$('dtela').textContent = pw + ' x ' + ph + ' px'; $('datual').textContent = dpiAtual;
const MENUS = {Samsung:'Configurações > Opções do desenvolvedor > Menor largura', Motorola:'Configurações > Opções do desenvolvedor > Menor largura', 'Xiaomi / Redmi / Poco':'Configurações > Configurações adicionais > Opções do desenvolvedor > Menor largura', Realme:'Configurações > Opções do desenvolvedor > Menor largura', Infinix:'Configurações > Opções do desenvolvedor > Menor largura'};
let dtexto = '';
$('fd').onsubmit = e => {
  e.preventDefault();
  if (!$('dmodelo').value.trim()) return $('dmodelo').focus();
  const marca = $('dmarca').value, modelo = $('dmodelo').value.trim(), passo = Number($('dperfil').value);
  if (marca.startsWith('Apple')) { $('dres').hidden = false; $('dtit').textContent = marca + ' ' + modelo; $('dvals').innerHTML = ''; $('dcam').textContent = 'O iPhone não permite mudar o DPI. Use o tamanho de texto e o zoom da tela, em Ajustes.'; dtexto = ''; $('dcopia').hidden = true; return }
  $('dcopia').hidden = false;
  const novo = Math.round(dpiAtual * (1 + passo * 0.1) / 10) * 10;
  const sw = Math.round(pw * 160 / novo);
  const sw0 = Math.round(pw * 160 / dpiAtual);
  $('dres').hidden = false; $('dtit').textContent = marca + ' ' + modelo;
  $('dvals').innerHTML = `<div class="row"><span>DPI atual</span><span>${dpiAtual}</span></div><div class="row"><span>DPI sugerido</span><span>${novo}</span></div><div class="row"><span>Menor largura atual</span><span>${sw0}</span></div><div class="row"><span>Menor largura sugerida</span><span>${sw}</span></div>`;
  $('dcam').textContent = 'Onde mudar: ' + (MENUS[marca] || 'Configurações > Opções do desenvolvedor > Menor largura') + '. Se não achar Opções do desenvolvedor, toque 7 vezes no número da versão em Sobre o telefone. Em alguns aparelhos o nome muda.' + (passo === 0 ? ' Você escolheu manter o padrão, então não precisa mudar nada.' : '');
  dtexto = `Empire Store Sensi - DPI ${marca} ${modelo}\nDPI atual: ${dpiAtual}\nDPI sugerido: ${novo}\nMenor largura sugerida: ${sw}`;
  $('m5').textContent = '';
  $('dres').scrollIntoView({behavior:'smooth'});
};
$('dcopia').onclick = async () => { $('m5').textContent = await copiar(dtexto) ? 'DPI copiado.' : 'Não deu para copiar. Tire um print.' };

// ---- FPS ----
const GUIAS = {
  60: ['Funciona como meta para telas de 60 Hz ou mais.','No Free Fire, abra as configurações de vídeo e ative FPS alto, se aparecer.','Use gráficos baixos para o jogo ficar mais estável.'],
  120: ['Precisa de tela de 120 Hz ou mais e de o jogo liberar essa taxa no seu aparelho.','Nas configurações de tela do celular, escolha 120 Hz, se existir.','No Free Fire, escolha a maior opção de FPS que aparecer e use gráficos baixos.'],
  240: ['A maioria dos celulares não mostra 240 FPS. Toque de 240 Hz não é a mesma coisa que tela de 240 Hz.','Só é possível se a tela e o jogo oferecerem essa taxa. Confira as duas configurações.','Se a opção não existir, use a maior que o seu aparelho mostrar.']
};
document.querySelectorAll('[data-fps]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-fps]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('guia').innerHTML = `<h2 style="margin-top:14px">Guia ${b.dataset.fps} FPS</h2>` + GUIAS[b.dataset.fps].map(t => `<p>• ${t}</p>`).join('');
});
const DICAS = ['Reinicie o celular antes de jogar','Feche os apps abertos em segundo plano','Deixe pelo menos alguns GB de armazenamento livres','Desligue a economia de bateria durante o jogo','Se o celular tiver modo jogo, ative','Nas configurações de tela, escolha a maior taxa de atualização','No Free Fire, reduza os gráficos e ative FPS alto, se aparecer','Pause downloads e atualizações','Não jogue carregando se o aparelho estiver esquentando'];
let feitos = load('dicas', []);
const prog = () => $('prog').textContent = `${feitos.length} de ${DICAS.length} ajustes feitos`;
DICAS.forEach((d,i) => {
  const l = document.createElement('label'); l.className = 'check';
  l.innerHTML = `<input type="checkbox" id="d${i}"><span>${d}</span>`; $('lista').append(l);
  const c = l.firstChild; c.checked = feitos.includes(i);
  c.onchange = () => { feitos = c.checked ? [...feitos,i] : feitos.filter(x => x!==i); save('dicas',feitos); prog() };
}); prog();

// ---- Prêmio ----
let seguiu = {}; // não é salvo: bloqueia de novo ao reabrir
function premium() {
  const ok = seguiu.tt;
  $('lock').hidden = !!ok; $('prem').hidden = !ok;
  if (ok) $('pvals').innerHTML = atual
    ? '<p class="mut">Versão mais rápida da sua sensi, para quem puxa capa de perto.</p>' + linhas(atual.map((v,i) => clamp(v + [12,10,8,5,0,8][i])))
    : '<p>Gere sua sensi na aba Sensi para ver a versão Prêmio.</p>';
}
for (const [id,url] of [['tt',TIKTOK]]) {
  const b = $(id); if (seguiu[id]) b.textContent += ' (aberto)';
  b.onclick = () => {
    if (!url) return $('m2').textContent = 'O link deste perfil ainda não foi adicionado.';
    window.open(url, '_blank');
    if (!seguiu[id]) b.textContent += ' (aberto)';
    seguiu[id] = true; setTimeout(premium, 1500);
  };
}

// ---- Pix (BR Code) ----
const tlv = (id,v) => id + String(v.length).padStart(2,'0') + v;
function crc16(s) {
  let c = 0xFFFF;
  for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i=0;i<8;i++) c = (c & 0x8000 ? (c<<1) ^ 0x1021 : c<<1) & 0xFFFF }
  return c.toString(16).toUpperCase().padStart(4,'0');
}
const p = tlv('00','01') + tlv('26', tlv('00','br.gov.bcb.pix') + tlv('01','+5524992683955')) + tlv('52','0000') + tlv('53','986') + tlv('54','10.00') + tlv('58','BR') + tlv('59','EMPIRE STORE SENSI') + tlv('60','BRASIL') + tlv('62', tlv('05','***')) + '6304';
$('brcode').value = p + crc16(p);

// ---- VIP: código assinado, válido só para este aparelho ----
let did = load('did', null);
if (!did) { did = 'ESS-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2,'0')).join('').toUpperCase(); save('did',did) }
$('did').value = did;
async function valido(codigo) {
  try {
    const sig = Uint8Array.from(atob(codigo.replace(/\s/g,'')), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('jwk', PUB, {name:'ECDSA',namedCurve:'P-256'}, false, ['verify']);
    return await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'}, key, sig, new TextEncoder().encode('ESS-VIP:'+did));
  } catch { return false }
}
let isVip = false;
function vipView() {
  $('buy').hidden = isVip; $('vip').hidden = !isVip; if (!isVip) return;
  const base = atual || BASE;
  $('vip').innerHTML = '<div class="card"><h2>VIP ativo</h2>' + (atual ? '' : '<p>Gere sua sensi na aba Sensi para personalizar os perfis.</p>') + '</div>' +
    [['Rush',15],['Equilibrado',0],['Precisão',-15]].map(([n,d]) => `<div class="card"><h2>Perfil ${n}</h2>${linhas(base.map(v => clamp(v+d)))}</div>`).join('') +
    '<div class="card"><h2>HUD sugerido (3 dedos)</h2><p>Botão de tiro à direita, tamanho entre 45% e 60%. Gelo e agachar perto do polegar direito. Pulo no alto à esquerda, para o indicador.</p></div>' +
    '<div class="card"><h2>Treino de 15 minutos</h2><p>5 min puxando para a cabeça em alvo parado.<br>5 min em alvo em movimento.<br>5 min de gelo e troca de arma.</p></div>';
}
$('ativar').onclick = async () => {
  const c = $('cod').value.trim();
  if (await valido(c)) { isVip = true; save('cod',c); vipView() }
  else $('m3').textContent = 'Código inválido para este aparelho. Confira se copiou ele inteiro.';
};
valido(load('cod','')).then(ok => { isVip = ok; vipView() });
                                     
