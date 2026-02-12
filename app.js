const dbName = "gastosDB";
let db;

const request = indexedDB.open(dbName, 1);

request.onupgradeneeded = e => {
  db = e.target.result;
  db.createObjectStore("gastos", { keyPath: "id" });
};

request.onsuccess = e => {
  db = e.target.result;
  atualizarTudo();
};

document.getElementById("data").valueAsDate = new Date();

document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();

  const gasto = {
    id: crypto.randomUUID(),
    descricao: descricao.value,
    valor: Number(valor.value),
    data: data.value,
    quem: quem.value,
    categoria: categoria.value
  };

  const tx = db.transaction("gastos", "readwrite");
  tx.objectStore("gastos").add(gasto);
  tx.oncomplete = () => {
    e.target.reset();
    document.getElementById("data").valueAsDate = new Date();
    atualizarTudo();
  };
});

function atualizarTudo() {
  const tx = db.transaction("gastos", "readonly");
  const store = tx.objectStore("gastos");
  const req = store.getAll();

  req.onsuccess = () => {
    const gastos = req.result;
    renderResumo(gastos);
    renderLista(gastos);
  };
}

/* =======================
   RESUMOS E TOTAIS
======================= */

function renderResumo(gastos) {
  const resumoGui = {};
  const resumoXubi = {};
  let totalGui = 0;
  let totalXubi = 0;

  gastos.forEach(g => {
    const metade = g.valor / 2;

    if (g.quem === "Gui") {
      resumoGui[g.categoria] = (resumoGui[g.categoria] || 0) + g.valor;
      totalGui += g.valor;
    }

    if (g.quem === "Xubi") {
      resumoXubi[g.categoria] = (resumoXubi[g.categoria] || 0) + g.valor;
      totalXubi += g.valor;
    }

    if (g.quem === "Ambos") {
      resumoGui[g.categoria] = (resumoGui[g.categoria] || 0) + metade;
      resumoXubi[g.categoria] = (resumoXubi[g.categoria] || 0) + metade;
      totalGui += metade;
      totalXubi += metade;
    }
  });

  document.getElementById("resumoGui").innerHTML = formatarResumo(resumoGui);
  document.getElementById("resumoXubi").innerHTML = formatarResumo(resumoXubi);

  document.getElementById("totalGui").innerText =
    `Total: ¥ ${totalGui.toFixed(0)}`;

  document.getElementById("totalXubi").innerText =
    `Total: ¥ ${totalXubi.toFixed(0)}`;
}

function formatarResumo(resumo) {
  if (Object.keys(resumo).length === 0) return "—";

  return Object.entries(resumo)
    .map(([cat, val]) => `${cat}: ¥ ${val.toFixed(0)}`)
    .join("<br>");
}

/* =======================
   LISTAGEM + APAGAR
======================= */

function renderLista(gastos) {
  const container = document.getElementById("listaGastos");

  if (gastos.length === 0) {
    container.innerHTML = "Nenhum gasto lançado.";
    return;
  }

  container.innerHTML = gastos.map(g => `
    <div style="
      display:flex;
      justify-content:space-between;
      align-items:center;
      margin-bottom:8px;
      padding-bottom:8px;
      border-bottom:1px solid #eee;
    ">
      <div>
        <strong>${g.descricao}</strong><br>
        ¥ ${g.valor} • ${g.categoria}<br>
        ${g.quem} • ${g.data}
      </div>
      <button onclick="apagarGasto('${g.id}')"
        style="
          background:#ff3b30;
          color:white;
          border:none;
          border-radius:6px;
          padding:6px 10px;
        ">
        Apagar
      </button>
    </div>
  `).join("");
}

function apagarGasto(id) {
  if (!confirm("Deseja apagar este gasto?")) return;

  const tx = db.transaction("gastos", "readwrite");
  tx.objectStore("gastos").delete(id);

  tx.oncomplete = () => atualizarTudo();
}
