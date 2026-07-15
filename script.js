// ============ TABS / PAINÉIS POR PERFIL ============
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function activateProfile(profile) {
  tabs.forEach(tab => {
    const isMatch = tab.dataset.profile === profile;
    tab.setAttribute("aria-selected", isMatch ? "true" : "false");
  });
  panels.forEach(panel => {
    const isMatch = panel.dataset.panel === profile;
    panel.hidden = !isMatch;
    if (isMatch) animateGauges(panel);
  });
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => activateProfile(tab.dataset.profile));
});

// ============ GAUGES CIRCULARES (SVG stroke-dashoffset) ============
const CIRCUMFERENCE = 314; // 2 * PI * r(50), arredondado

function animateGauges(scope) {
  const gauges = scope.querySelectorAll(".gauge");
  gauges.forEach(gauge => {
    const value = parseFloat(gauge.dataset.value) || 0;
    const fill = gauge.querySelector(".gauge-fill");
    const offset = CIRCUMFERENCE - (CIRCUMFERENCE * Math.min(value, 100)) / 100;
    // reset then animate, para funcionar mesmo ao trocar de aba repetidamente
    fill.style.transition = "none";
    fill.style.strokeDashoffset = CIRCUMFERENCE;
    // força reflow antes de reativar a transição
    void fill.offsetWidth;
    fill.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)";
    requestAnimationFrame(() => {
      fill.style.strokeDashoffset = offset;
    });
  });
}

// Anima os gauges do painel visível ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
  const initialPanel = document.querySelector(".panel:not([hidden])");
  if (initialPanel) animateGauges(initialPanel);
});

// ============ SIMULADOR DE PICO DE ESTRESSE ============
const btnSimular = document.getElementById("btnSimularEstresse");
const stressModal = document.getElementById("stressModal");
const closeStressModal = document.getElementById("closeStressModal");
const stressSimStatus = document.getElementById("stressSimStatus");
const trabalhadorGauge = document.querySelector('.panel[data-panel="trabalhador"] .gauge');
const trabalhadorGaugeNum = document.querySelector('.panel[data-panel="trabalhador"] .gauge-num');

// Elementos do batimento no topo da página (hero)
const heroVitals = document.getElementById("heroVitals");
const heroFC = document.getElementById("heroFC");
const heroEstresse = document.getElementById("heroEstresse");
const pulseAnims = document.querySelectorAll(".pulse-line animateMotion");

const FC_NORMAL = "78";
const FC_PICO = "134";
const GAUGE_TRABALHADOR_NORMAL = { valor: "34", tom: "watch" };
const GAUGE_TRABALHADOR_PICO = { valor: "88", tom: "alert" };

let simulacaoEstresseAtiva = false;

function setVelocidadeBatimento(duracao) {
  pulseAnims.forEach(anim => {
    anim.setAttribute("dur", duracao);
    // reinicia a animação já com a nova duração
    if (typeof anim.beginElement === "function") {
      try { anim.beginElement(); } catch (e) { /* alguns navegadores exigem o elemento no DOM */ }
    }
  });
}

function ativarPicoNoHero() {
  if (!heroVitals) return;
  heroVitals.classList.add("is-stressed");
  if (heroFC) heroFC.textContent = FC_PICO;
  if (heroEstresse) heroEstresse.textContent = "alto";
  setVelocidadeBatimento("1s");
}

function desativarPicoNoHero() {
  if (!heroVitals) return;
  heroVitals.classList.remove("is-stressed");
  if (heroFC) heroFC.textContent = FC_NORMAL;
  if (heroEstresse) heroEstresse.textContent = "baixo";
  setVelocidadeBatimento("3s");
}

function definirGaugeTrabalhador({ valor, tom }) {
  if (!trabalhadorGauge || !trabalhadorGaugeNum) return;
  trabalhadorGauge.dataset.tone = tom;
  trabalhadorGauge.dataset.value = valor;
  trabalhadorGaugeNum.textContent = `${valor}%`;
  animateGauges(trabalhadorGauge.closest(".panel"));
}

function iniciarSimulacaoEstresse() {
  simulacaoEstresseAtiva = true;
  btnSimular.textContent = btnSimular.dataset.labelStop;
  btnSimular.classList.add("is-active");
  if (stressSimStatus) stressSimStatus.hidden = false;

  definirGaugeTrabalhador(GAUGE_TRABALHADOR_PICO);
  ativarPicoNoHero();

  stressModal.classList.add("is-open");
  stressModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  adicionarAoHistorico("Pico de estresse simulado", "stress", "Só você viu este alerta");
}

function interromperSimulacaoEstresse() {
  simulacaoEstresseAtiva = false;
  btnSimular.textContent = btnSimular.dataset.labelStart;
  btnSimular.classList.remove("is-active");
  if (stressSimStatus) stressSimStatus.hidden = true;

  definirGaugeTrabalhador(GAUGE_TRABALHADOR_NORMAL);
  desativarPicoNoHero();

  adicionarAoHistorico("Simulação de pico de estresse interrompida", "stress", "Estado normal restaurado");
}

function fecharModalEstresse() {
  // fechar o modal só esconde o aviso — a simulação continua ativa
  // até o botão "Interromper simulação" ser usado
  stressModal.classList.remove("is-open");
  stressModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

if (btnSimular) {
  btnSimular.addEventListener("click", () => {
    if (simulacaoEstresseAtiva) {
      interromperSimulacaoEstresse();
    } else {
      iniciarSimulacaoEstresse();
    }
  });
}
if (closeStressModal) {
  closeStressModal.addEventListener("click", fecharModalEstresse);
}
if (stressModal) {
  stressModal.addEventListener("click", (e) => {
    if (e.target === stressModal) fecharModalEstresse();
  });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && stressModal.classList.contains("is-open")) {
    fecharModalEstresse();
  }
});

// ============ SIMULADOR DE ALERTA DE ASSÉDIO (TOQUE TRIPLO) ============
const btnSimularAssedio = document.getElementById("btnSimularAssedio");
const sosModal = document.getElementById("sosModal");
const closeSosModal = document.getElementById("closeSosModal");
const sosSimStatus = document.getElementById("sosSimStatus");
const sosSimBlock = document.getElementById("sosSimBlock");

let simulacaoSosAtiva = false;

function iniciarSimulacaoSos() {
  simulacaoSosAtiva = true;
  btnSimularAssedio.textContent = btnSimularAssedio.dataset.labelStop;
  btnSimularAssedio.classList.add("is-active");
  if (sosSimStatus) sosSimStatus.hidden = false;
  if (sosSimBlock) sosSimBlock.classList.add("is-active");

  sosModal.classList.add("is-open");
  sosModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  adicionarAoHistorico("Alerta de assédio simulado (toque triplo)", "sos", "Canal confidencial de apoio");
}

function interromperSimulacaoSos() {
  simulacaoSosAtiva = false;
  btnSimularAssedio.textContent = btnSimularAssedio.dataset.labelStart;
  btnSimularAssedio.classList.remove("is-active");
  if (sosSimStatus) sosSimStatus.hidden = true;
  if (sosSimBlock) sosSimBlock.classList.remove("is-active");

  adicionarAoHistorico("Simulação de alerta de assédio interrompida", "sos", "Estado normal restaurado");
}

function fecharModalSos() {
  // fechar o modal só esconde o aviso — a simulação continua ativa
  // até o botão "Interromper simulação" ser usado
  sosModal.classList.remove("is-open");
  sosModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

if (btnSimularAssedio) {
  btnSimularAssedio.addEventListener("click", () => {
    if (simulacaoSosAtiva) {
      interromperSimulacaoSos();
    } else {
      iniciarSimulacaoSos();
    }
  });
}
if (closeSosModal) {
  closeSosModal.addEventListener("click", fecharModalSos);
}
if (sosModal) {
  sosModal.addEventListener("click", (e) => {
    if (e.target === sosModal) fecharModalSos();
  });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sosModal.classList.contains("is-open")) {
    fecharModalSos();
  }
});

// ============ CADASTRO DO USUÁRIO (salvo só neste navegador) ============
const REG_KEY = "salus_cadastro";
const HISTORY_KEY = "salus_historico";

const registrationForm = document.getElementById("registrationForm");
const btnLimparCadastro = document.getElementById("btnLimparCadastro");
const btnLimparHistorico = document.getElementById("btnLimparHistorico");
const historyBody = document.getElementById("historyBody");
const historyEmptyRow = document.getElementById("historyEmptyRow");

function carregarCadastro() {
  try {
    return JSON.parse(localStorage.getItem(REG_KEY)) || null;
  } catch (e) {
    return null;
  }
}

function salvarCadastro(dados) {
  localStorage.setItem(REG_KEY, JSON.stringify(dados));
}

function renderCadastro() {
  const dados = carregarCadastro();
  document.getElementById("sumNome").textContent = dados?.nome || "Ainda não informado";
  document.getElementById("sumSetor").textContent = dados?.setor || "Ainda não informado";
  document.getElementById("sumContato").textContent = dados?.contato || "Ainda não informado";
  document.getElementById("sumConsentimento").textContent = dados?.consentimento
    ? "Concedido"
    : "Não concedido";

  if (registrationForm && dados) {
    registrationForm.regNome.value = dados.nome || "";
    registrationForm.regSetor.value = dados.setor || "";
    registrationForm.regContato.value = dados.contato || "";
    registrationForm.regConsentimento.checked = !!dados.consentimento;
  }
}

if (registrationForm) {
  registrationForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const dados = {
      nome: registrationForm.regNome.value.trim(),
      setor: registrationForm.regSetor.value.trim(),
      contato: registrationForm.regContato.value.trim(),
      consentimento: registrationForm.regConsentimento.checked
    };
    salvarCadastro(dados);
    renderCadastro();
    adicionarAoHistorico("Cadastro atualizado", "reg", "Guardado só neste dispositivo");
  });
}

if (btnLimparCadastro) {
  btnLimparCadastro.addEventListener("click", () => {
    localStorage.removeItem(REG_KEY);
    if (registrationForm) registrationForm.reset();
    renderCadastro();
    adicionarAoHistorico("Cadastro apagado", "reg", "Removido deste dispositivo");
  });
}

// ============ HISTÓRICO DE ACONTECIMENTOS ============
function carregarHistorico() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function salvarHistorico(lista) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(lista));
}

function formatarQuando(iso) {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
  });
}

function renderHistorico() {
  if (!historyBody) return;
  const lista = carregarHistorico();
  historyBody.innerHTML = "";

  if (lista.length === 0) {
    historyBody.appendChild(historyEmptyRow);
    return;
  }

  lista.slice().reverse().forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="history__when">${formatarQuando(item.quando)}</td>
      <td class="history__event">${item.evento}</td>
      <td><span class="history__badge history__badge--${item.tipo}">${item.destino}</span></td>
    `;
    historyBody.appendChild(tr);
  });
}

function adicionarAoHistorico(evento, tipo, destino) {
  const lista = carregarHistorico();
  lista.push({ quando: new Date().toISOString(), evento, tipo, destino });
  salvarHistorico(lista);
  renderHistorico();
}

if (btnLimparHistorico) {
  btnLimparHistorico.addEventListener("click", () => {
    localStorage.removeItem(HISTORY_KEY);
    renderHistorico();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderCadastro();
  renderHistorico();
});

// ============ SCROLL REVEAL ============
const revealTargets = document.querySelectorAll(
  ".flow__stop, .card, .ethic, .nr1__item"
);
revealTargets.forEach(el => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealTargets.forEach(el => observer.observe(el));
