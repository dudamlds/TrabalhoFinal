async function validarCidade(destino) {
    // API Nominatim para validar cidades reais
    const url = `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(destino)}&format=json&limit=1`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        return data.length > 0 ? data[0] : null;
    } catch {
        return null;
    }
}

function mostrarAlerta(msg) {
    const alertBox = document.getElementById("alert");
    alertBox.innerHTML = msg;
    alertBox.classList.remove("hidden");
}

function limparAlerta() {
    document.getElementById("alert").classList.add("hidden");
}

function gerarValoresReais(tipo, nivel) {
    // valores mais realistas
    const base = {
        baixa: { hotel: 90, comida: 45, passeio: 25 },
        media: { hotel: 140, comida: 70, passeio: 40 },
        alta:  { hotel: 220, comida: 110, passeio: 65 }
    };

    const v = base[nivel];

    return {
        hotel: Math.floor(v.hotel * (0.9 + Math.random() * 0.3)),
        comida: Math.floor(v.comida * (0.9 + Math.random() * 0.3)),
        passeio: Math.floor(v.passeio * (0.9 + Math.random() * 0.3))
    };
}

function identificarNivel(local) {
    const t = local.type?.toLowerCase() || "";
    const classe = local.class?.toLowerCase() || "";

    if (t.includes("city") || classe.includes("city")) return "alta";
    if (classe.includes("town")) return "media";
    return "baixa";
}

function gerarChecklist() {
    const itens = ["Documentos", "Roupas", "Higiene", "Dinheiro/Cartão", "Carregador", "Protetor Solar"];
    return itens.map((item, i) => `
        <div class="check-item">
            <input type="checkbox" id="item${i}">
            <label for="item${i}">${item}</label>
        </div>
    `).join("");
}

function gerarRoteiro(dias) {
    const opcoes = [
        "Praias e pontos turísticos",
        "Centro histórico e museus",
        "Passeios gastronômicos",
        "Trilhas e natureza",
        "Compras e artesanato",
        "Praias afastadas",
        "Passeio cultural e música"
    ];

    let html = "";
    for (let i = 1; i <= dias; i++) {
        html += `<li><b>Dia ${i}:</b> ${opcoes[Math.floor(Math.random() * opcoes.length)]}</li>`;
    }
    return html;
}

async function gerarPlanejamento() {
    limparAlerta();

    const destino = document.getElementById("destino").value.trim();
    const dias = Number(document.getElementById("dias").value);
    const orcamento = Number(document.getElementById("orcamento").value);

    if (!destino || dias <= 0 || orcamento <= 0) {
        mostrarAlerta("Preencha todos os campos corretamente!");
        return;
    }

    // validação externa da cidade
    const local = await validarCidade(destino);

    if (!local) {
        mostrarAlerta("❌ Esse destino não foi encontrado. Verifique a ortografia!");
        return;
    }

    // nível realista de preço
    const nivel = identificarNivel(local);
    const valores = gerarValoresReais(destino, nivel);

    const hospedagem = valores.hotel * dias;
    const alimentacao = valores.comida * dias;
    const passeios = valores.passeio * dias;
    const total = hospedagem + alimentacao + passeios;

    document.getElementById("resultado").classList.remove("hidden");

    document.getElementById("info").innerHTML =
        `Destino: <b>${destino}</b><br>${dias} dias<br>Nível de preço: <b>${nivel}</b>`;

    document.getElementById("roteiro").innerHTML = gerarRoteiro(dias);

    let msg = `
        Hospedagem (por dia: R$ ${valores.hotel}): R$ ${hospedagem}<br>
        Alimentação (por dia: R$ ${valores.comida}): R$ ${alimentacao}<br>
        Passeios (por dia: R$ ${valores.passeio}): R$ ${passeios}<br>
        <br><b>Total estimado: R$ ${total}</b><br><br>
    `;

    if (total > orcamento) {
        msg += `<span style="color:red;font-weight:bold;">⚠️ Acima do orçamento!</span>`;
    } else {
        msg += `<span style="color:green;font-weight:bold;">✔️ Dentro do orçamento!</span>`;
    }

    document.getElementById("gastos").innerHTML = msg;
    document.getElementById("checklist").innerHTML = gerarChecklist();
}
