// script.js - Lógica de Agendamentos
const STORAGE_KEY = "agendamentos_barbearia";

/* ====== Helpers ====== */
function hojeISO() {
    const d = new Date();
    // Ajuste para timezone local
    const tzOffset = d.getTimezoneOffset() * 60000;
    const local = new Date(d - tzOffset);
    return local.toISOString().split('T')[0];
}

function lerAgendamentos(){
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function salvarLista(lista){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

/* ====== Form: aplicar data mínima para hoje ====== */
function aplicarMinData() {
    const inputData = document.getElementById("data");
    if(!inputData) return;
    inputData.setAttribute("min", hojeISO());
}

/* ====== Salvar Agendamento (cliente) ====== */
function salvarAgendamento() {
    const nome = document.getElementById("nome").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const servico = document.getElementById("servico").value;
    const data = document.getElementById("data").value;
    const hora = document.getElementById("hora").value;

    // Validação simples
    if (!nome || !telefone || !servico || !data || !hora) {
        alert("Por favor preencha todos os campos.");
        return;
    }

    // Validação telefone (mínimo 8 dígitos numéricos)
    const digits = telefone.replace(/\D/g, "");
    if (digits.length < 8) {
        alert("Por favor informe um telefone válido (mínimo 8 dígitos).");
        return;
    }

    // Não permitir agendamento no passado
    const agDateTime = new Date(`${data}T${hora}`);
    const now = new Date();
    if (agDateTime < now) {
        alert("Não é possível agendar para uma data/hora passada.");
        return;
    }

    // Checar conflito: mesmo data e hora já reservado
    const lista = lerAgendamentos();
    const conflito = lista.find(a => a.data === data && a.hora === hora);
    if (conflito) {
        if (!confirm("Já existe um agendamento nesse dia e hora. Deseja ainda assim cadastrar?")) {
            return;
        }
    }

    const id = Date.now(); // id simples
    const agendamento = { id, nome, telefone, servico, data, hora, criadoEm: new Date().toISOString() };

    lista.push(agendamento);
    salvarLista(lista);

    alert("Agendamento realizado com sucesso! ✔️");
    // limpa formulário
    document.getElementById("nome").value = "";
    document.getElementById("telefone").value = "";
    document.getElementById("servico").value = "";
    document.getElementById("data").value = "";
    document.getElementById("hora").value = "";
    // opcional: redirecionar
    // window.location.href = "index.html";
}

/* ====== Carregar agendamentos (painel admin) ====== */
function carregarAgendamentos() {
    const container = document.getElementById("lista-agendamentos");
    if(!container) return;

    const lista = lerAgendamentos();
    container.innerHTML = "";

    if (lista.length === 0) {
        container.innerHTML = `<div class="card"><p class="meta">Nenhum agendamento encontrado.</p></div>`;
        return;
    }

    // ordenar por data + hora
    lista.sort((a,b) => {
        if (a.data === b.data) return a.hora.localeCompare(b.hora);
        return a.data.localeCompare(b.data);
    });

    lista.forEach(a => {
        const div = document.createElement("div");
        div.className = "agendamento-item card";
        div.innerHTML = `
            <div>
                <strong>${escapeHtml(a.nome)}</strong> <span class="meta">— ${escapeHtml(a.servico)}</span><br>
                <span class="meta">📅 ${a.data} • ⏰ ${a.hora} • 📞 ${formatPhone(a.telefone)}</span>
            </div>
            <div class="item-right">
                <button class="btn secondary" onclick="verDetalhes(${a.id})">Detalhes</button>
                <button class="btn" style="background:#b33333;color:#fff" onclick="deletarAgendamento(${a.id})">Excluir</button>
            </div>
        `;
        container.appendChild(div);
    });
}

/* ====== Excluir agendamento ====== */
function deletarAgendamento(id) {
    if (!confirm("Deseja realmente excluir este agendamento?")) return;
    let lista = lerAgendamentos();
    lista = lista.filter(a => a.id !== id);
    salvarLista(lista);
    carregarAgendamentos();
}

/* ====== Ver detalhes (modal simples via alert) ====== */
function verDetalhes(id) {
    const lista = lerAgendamentos();
    const a = lista.find(x => x.id === id);
    if (!a) { alert("Agendamento não encontrado."); return; }
    const texto = `Cliente: ${a.nome}\nTelefone: ${formatPhone(a.telefone)}\nServiço: ${a.servico}\nData: ${a.data}\nHora: ${a.hora}\nCriado em: ${new Date(a.criadoEm).toLocaleString()}`;
    alert(texto);
}

/* ====== Pequenas utilidades ====== */
function formatPhone(t){
    if(!t) return "";
    const nums = t.replace(/\D/g,'');
    if (nums.length <= 8) return nums.replace(/(\d{4})(\d+)/, '$1-$2');
    if (nums.length === 10) return nums.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    if (nums.length === 11) return nums.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    return t;
}

// Escapa texto para evitar XSS em strings internas
function escapeHtml(text) {
    if (!text) return "";
    return text.replace(/[&<>"']/g, function(m){
        return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' })[m];
    });
}

/* ====== Eventos iniciais ====== */
document.addEventListener("DOMContentLoaded", function(){
    aplicarMinData();
    // Caso esteja na página admin
    if (document.getElementById("lista-agendamentos")) {
        carregarAgendamentos();
    }
});
let slideIndex = 0;
showSlides(slideIndex);

// Botões
const next = document.querySelector(".next");
const prev = document.querySelector(".prev");

next.addEventListener("click", () => changeSlide(1));
prev.addEventListener("click", () => changeSlide(-1));

// Bolinhas
const dots = document.querySelectorAll(".dot");
dots.forEach((dot, i) => {
    dot.addEventListener("click", () => showSlides(slideIndex = i));
});

function changeSlide(n) {
    showSlides(slideIndex += n);
}

function showSlides(n) {
    const slides = document.querySelectorAll(".slide");

    if (n >= slides.length) slideIndex = 0;
    if (n < 0) slideIndex = slides.length - 1;

    slides.forEach(slide => slide.style.display = "none");
    dots.forEach(dot => dot.classList.remove("active"));

    slides[slideIndex].style.display = "block";
    dots[slideIndex].classList.add("active");
}

// Auto play
setInterval(() => {
    changeSlide(1);
}, 5000);
