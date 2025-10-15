document.addEventListener("DOMContentLoaded", () => {
  const sections = {
    dashboard: document.getElementById("dashboard-section"),
    contas: document.getElementById("contas-section"),
    categorias: document.getElementById("categorias-section"),
    transacoes: document.getElementById("transacoes-section")
  };

  const menuItems = document.querySelectorAll(".menu-item");
  menuItems.forEach(item => {
    item.addEventListener("click", () => {
      menuItems.forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      Object.values(sections).forEach(sec => sec && sec.classList.add("hidden"));
      const target = sections[item.dataset.section];
      if (target) target.classList.remove("hidden");
    });
  });

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", () => window.location.href = "index.html");

  // Estado
  let contas = [];
  let categorias = [];
  let transacoes = [];

  // ===== CONTAS =====
  const contaForm = document.getElementById("conta-form");
  const listaContas = document.getElementById("lista-contas");
  const contaSelect = document.getElementById("conta-selecionada");
  const filtroBanco = document.getElementById("filtroBanco");

  if (contaForm) {
    contaForm.addEventListener("submit", e => {
      e.preventDefault();
      const nome = document.getElementById("conta-nome").value.trim();
      const saldo = parseFloat(document.getElementById("conta-saldo").value);
      if (!nome || isNaN(saldo)) return alert("Preencha nome e saldo válidos.");

      contas.push({ id: Date.now(), nome, saldo });
      atualizarContas();
      contaForm.reset();
    });
  }

  function atualizarContas() {
    if (listaContas) listaContas.innerHTML = "";
    if (contaSelect) contaSelect.innerHTML = '<option value="">Selecione a conta</option>';
    if (filtroBanco) filtroBanco.innerHTML = '<option value="">Todos os bancos</option>';

    contas.forEach(c => {
      // lista de contas
      if (listaContas) {
        const li = document.createElement("li");
        li.innerHTML = `
          ${c.nome} - Saldo: R$ ${c.saldo.toFixed(2)}
          <button class="delete-btn" onclick="excluirConta(${c.id})">Excluir</button>
        `;
        listaContas.appendChild(li);
      }

      // selects
      if (contaSelect) {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.nome;
        contaSelect.appendChild(opt);
      }

      if (filtroBanco) {
        const opt2 = document.createElement("option");
        opt2.value = c.id;
        opt2.textContent = c.nome;
        filtroBanco.appendChild(opt2);
      }
    });

    atualizarResumo();
  }

  window.excluirConta = id => {
    contas = contas.filter(c => c.id !== id);
    transacoes = transacoes.filter(t => t.contaId !== id);
    atualizarContas();
    atualizarTabela();
  };

  // ===== CATEGORIAS =====
  const categoriaForm = document.getElementById("categoria-form");
  const listaCategorias = document.getElementById("lista-categorias");
  const categoriaSelect = document.getElementById("categoria-selecionada");
  const filtroCategoriaSelect = document.getElementById("filtroCategoria");

  if (categoriaForm) {
    categoriaForm.addEventListener("submit", e => {
      e.preventDefault();
      const nome = document.getElementById("categoria-nome").value.trim();
      if (!nome) return alert("Digite o nome da categoria.");
      categorias.push(nome);
      atualizarCategorias();
      categoriaForm.reset();
    });
  }

  function atualizarCategorias() {
    if (listaCategorias) listaCategorias.innerHTML = "";
    if (categoriaSelect) categoriaSelect.innerHTML = '<option value="">Selecione a categoria</option>';
    if (filtroCategoriaSelect) filtroCategoriaSelect.innerHTML = '<option value="">Todas as categorias</option>';

    categorias.forEach(cat => {
      if (listaCategorias) {
        const li = document.createElement("li");
        li.innerHTML = `
          ${cat}
          <button class="delete-btn" onclick="excluirCategoria('${cat.replace(/'/g, "\\'")}')">Excluir</button>
        `;
        listaCategorias.appendChild(li);
      }

      if (categoriaSelect) {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        categoriaSelect.appendChild(opt);
      }

      if (filtroCategoriaSelect) {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        filtroCategoriaSelect.appendChild(opt);
      }
    });
  }

  window.excluirCategoria = nome => {
    categorias = categorias.filter(c => c !== nome);
    transacoes = transacoes.filter(t => t.categoria !== nome);
    atualizarCategorias();
    atualizarTabela();
    atualizarResumo();
  };

  // ===== TRANSAÇÕES =====
  const form = document.getElementById("transaction-form");
  const list = document.getElementById("transaction-list");

  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const desc = document.getElementById("desc").value.trim();
      const amount = parseFloat(document.getElementById("amount").value);
      const type = document.getElementById("type").value;
      const contaId = parseInt(document.getElementById("conta-selecionada").value);
      const categoria = document.getElementById("categoria-selecionada").value;
      const date = document.getElementById("date").value;

      if (!desc || isNaN(amount) || !contaId || !categoria || !date)
        return alert("Preencha todos os campos corretamente.");

      const conta = contas.find(c => c.id === contaId);
      if (!conta) return alert("Conta inválida.");

      if (type === "entrada") conta.saldo += amount;
      else conta.saldo -= amount;

      transacoes.push({ id: Date.now(), desc, amount, type, date, contaId, categoria });
      atualizarContas();
      atualizarTabela();
      atualizarResumo();
      form.reset();
    });
  }

  function atualizarTabela() {
    if (!list) return;
    list.innerHTML = "";
    transacoes.forEach(t => {
      const conta = contas.find(c => c.id === t.contaId);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${t.date}</td>
        <td>${t.desc}</td>
        <td>${t.type}</td>
        <td>R$ ${t.amount.toFixed(2)}</td>
        <td>${conta ? conta.nome : "?"}</td>
        <td>${t.categoria}</td>
        <td><button class="delete-btn" onclick="excluirTransacao(${t.id})">Excluir</button></td>
      `;
      list.appendChild(tr);
    });
    atualizarResumo();
  }

  window.excluirTransacao = id => {
    const t = transacoes.find(x => x.id === id);
    if (!t) return;
    const conta = contas.find(c => c.id === t.contaId);
    if (t.type === "entrada") conta.saldo -= t.amount;
    else conta.saldo += t.amount;
    transacoes = transacoes.filter(x => x.id !== id);
    atualizarContas();
    atualizarTabela();
  };

  // ===== RESUMO + FILTROS =====
  const filtroDataInicio = document.getElementById("filtroDataInicio");
  const filtroDataFim = document.getElementById("filtroDataFim");
  const btnFiltrar = document.getElementById("aplicarFiltros");

  if (btnFiltrar) btnFiltrar.addEventListener("click", atualizarResumo);

  let graficoCategorias, graficoBancos;

  function atualizarResumo() {
    const inicio = filtroDataInicio?.value ? new Date(filtroDataInicio.value) : null;
    const fim = filtroDataFim?.value ? new Date(filtroDataFim.value) : null;
    const filtroCat = filtroCategoriaSelect?.value || "";
    const filtroContaId = filtroBanco?.value ? parseInt(filtroBanco.value) : null;

    const transacoesFiltradas = transacoes.filter(t => {
      const dataT = new Date(t.date);
      const dentroPeriodo = (!inicio || dataT >= inicio) && (!fim || dataT <= fim);
      const categoriaOk = !filtroCat || t.categoria === filtroCat;
      const contaOk = !filtroContaId || t.contaId === filtroContaId;
      return dentroPeriodo && categoriaOk && contaOk;
    });

    const entradas = transacoesFiltradas
      .filter(t => t.type === "entrada")
      .reduce((a, t) => a + t.amount, 0);
    const saidas = transacoesFiltradas
      .filter(t => t.type === "saida")
      .reduce((a, t) => a + t.amount, 0);
    const saldo = contas.reduce((a, c) => a + c.saldo, 0);

    document.getElementById("resumo-saldo").textContent = `R$ ${saldo.toFixed(2)}`;
    document.getElementById("resumo-entradas").textContent = `R$ ${entradas.toFixed(2)}`;
    document.getElementById("resumo-saidas").textContent = `R$ ${saidas.toFixed(2)}`;

    atualizarGraficoCategorias(transacoesFiltradas);
    atualizarGraficoBancos();
  }

  // ===== GRÁFICOS COM VALORES =====
  function atualizarGraficoCategorias(transacoesFiltradas = transacoes) {
    const canvas = document.getElementById("grafico-categorias");
    if (!canvas || typeof Chart === "undefined") return;
    const ctx = canvas.getContext("2d");

    const categoriasResumo = {};
    transacoesFiltradas.forEach(t => {
      if (t.type === "saida") {
        const k = t.categoria || "Outros";
        categoriasResumo[k] = (categoriasResumo[k] || 0) + t.amount;
      }
    });

    if (graficoCategorias) graficoCategorias.destroy();
    graficoCategorias = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: Object.keys(categoriasResumo),
        datasets: [
          {
            data: Object.values(categoriasResumo),
            backgroundColor: ["#60a5fa", "#f87171", "#34d399", "#fbbf24", "#a78bfa", "#f472b6"]
          }
        ]
      },
      options: {
        plugins: {
          legend: { position: "bottom" },
          datalabels: {
            color: "#fff",
            font: { weight: "bold", size: 14 },
            formatter: value => `R$ ${value.toFixed(2)}`
          }
        }
      },
      plugins: [ChartDataLabels]
    });
  }

  function atualizarGraficoBancos() {
    const canvas = document.getElementById("grafico-bancos");
    if (!canvas || typeof Chart === "undefined") return;
    const ctx = canvas.getContext("2d");

    const labels = contas.map(c => c.nome);
    const valores = contas.map(c => c.saldo);

    if (graficoBancos) graficoBancos.destroy();
    graficoBancos = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data: valores,
            backgroundColor: ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"]
          }
        ]
      },
      options: {
        plugins: {
          legend: { position: "bottom" },
          datalabels: {
            color: "#fff",
            font: { weight: "bold", size: 14 },
            formatter: value => `R$ ${value.toFixed(2)}`
          }
        }
      },
      plugins: [ChartDataLabels]
    });
  }

  // Inicializar
  atualizarContas();
  atualizarCategorias();
  atualizarTabela();
  atualizarResumo();
});
