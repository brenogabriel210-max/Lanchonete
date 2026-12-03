const dialog = document.getElementById('flavors-dialog');
const lista = document.getElementById('flavors-list');
const titulo = dialog.querySelector('h4');
const itenscarrinho = document.getElementById('cart-items');
const totalcarrinho = document.getElementById('cart-total');
const carrinhovazio = document.querySelector('.cart-empty');

const catalogo = {
    refri: {
        marcas: {
            'Coca-cola': ['Normal', 'Zero'],
            'Fanta': ['Laranja', 'Uva', 'Zero'],
            'Guaraná': ['Normal', 'Zero']
        },
        tamanhos: [
            { nome: 'Lata 350ml', preco: 8 },
            { nome: '600ml', preco: 10 },
            { nome: '2 litros', preco: 12 }
        ]
    }
};

const listas = {
    coxinha: ['Frango c/ catupiry', 'Frango cremoso', 'Queijo c/ presunto'],
    enrolado: ['Enrolado c/ queijo', 'Enrolado s/ queijo'],
    risole: ['Carne', 'Queijo c/ presunto'],
    agua: ['Com gás', 'Sem gás'],
    shake: ['Morango', 'Chocolate', 'Ovomaltine', 'Flocos'],
    suco: ['Laranja', 'Acerola', 'Maracujá', 'Abacaxi'],
    pastel: ['Carne', 'Queijo', 'Frango'],
    alcool: ['Cerveja', 'Vodka'],
    energetico: ['Red Bull', 'Monster']
};

let carrinho = [];

function formatar(valor) {
    return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

function lerpreco(texto) {
    return Number(texto.replace(/[^\d,]/g, '').replace(',', '.'));
}

function desenharcarrinho() {
    itenscarrinho.innerHTML = '';
    let total = 0;

    carrinho.forEach((item, i) => {
        total += item.preco * item.qtd;
        const li = document.createElement('li');
        li.innerHTML = `
        <div class="cart-item-info">
            <span>${item.nome}</span>
            <small>${formatar(item.preco)} cada</small>
        </div>
        <div class="cart-qty">
            <button data-acao="menos" data-i="${i}">-</button>
            <span>${item.qtd}</span>
            <button data-acao="mais" data-i="${i}">+</button>
        </div>`;
        itenscarrinho.appendChild(li);
    });

    totalcarrinho.textContent = formatar(total);
    carrinhovazio.hidden = carrinho.length > 0;
}

function adicionar(nome, preco) {
    const existente = carrinho.find(item => item.nome === nome);
    if (existente) existente.qtd++;
    else carrinho.push({ nome, preco, qtd: 1 });
    desenharcarrinho();
}

itenscarrinho.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const i = Number(btn.dataset.i);
    carrinho[i].qtd += btn.dataset.acao === 'mais' ? 1 : -1;
    if (carrinho[i].qtd <= 0) carrinho.splice(i, 1);
    desenharcarrinho();
});

document.querySelector('.checkout-btn').addEventListener('click', async () => {
    if (carrinho.length === 0) return;

    const resposta = await fetch('/pedido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itens: carrinho })
    });
    const dados = await resposta.json();

    if (!resposta.ok) {
        alert(dados.erro);
        return;
    }
    alert(`Pedido #${dados.numero} confirmado! Total: ${formatar(dados.total)}`);
    carrinho = [];
    desenharcarrinho();
});

function escolher(texto, opcoes, aoEscolher) {
    titulo.textContent = texto;
    lista.innerHTML = '';

    opcoes.forEach(op => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'flavor';
        b.textContent = op.rotulo;
        b.addEventListener('click', () => aoEscolher(op));
        lista.appendChild(b);
    });
}

function escolhersabor(nome, preco, sabores) {
    escolher('Escolha o sabor', sabores.map(s => ({ rotulo: s })), sabor => {
        adicionar(`${nome} - ${sabor.rotulo}`, preco);
        dialog.close();
    });
}

function escolherBebida(tipo) {
    const { marcas, tamanhos } = catalogo[tipo];
    const listaMarcas = Object.keys(marcas).map(m => ({ rotulo: m }));

    escolher('Escolha a marca', listaMarcas, marca => {
        const versoes = marcas[marca.rotulo].map(v => ({ rotulo: v }));

        escolher('Escolha a versão', versoes, versao => {
            const listaTamanhos = tamanhos.map(t => ({
                ...t,
                rotulo: `${t.nome} - ${formatar(t.preco)}`
            }));

            escolher('Escolha o tamanho', listaTamanhos, tam => {
                adicionar(`${marca.rotulo} ${versao.rotulo} ${tam.nome}`, tam.preco);
                dialog.close();
            });
        });
    });
}

document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        const nome = card.querySelector('h3').textContent;
        const preco = lerpreco(card.querySelector('.price').textContent);
        const tipo = card.dataset.produto;

        if (tipo && catalogo[tipo]) {
            escolherBebida(tipo);
            dialog.showModal();
        } else if (tipo && listas[tipo]) {
            escolhersabor(nome, preco, listas[tipo]);
            dialog.showModal();
        } else if (card.dataset.flavors) {
            const sabores = card.dataset.flavors.split(',').map(s => s.trim());
            escolhersabor(nome, preco, sabores);
            dialog.showModal();
        } else {
            adicionar(nome, preco);
        }
    });
});

document.getElementById('flavors-cancel').addEventListener('click', () => dialog.close());

desenharcarrinho();
const abas = document.querySelectorAll('.navbar nav a');
const secoes = document.querySelectorAll('.menu-section');

function mostrarsecao(id) {
    secoes.forEach(s => s.classList.toggle('ativa', s.id === id));
    abas.forEach(a => a.classList.toggle('ativa', a.getAttribute('href') === '#' + id));
}

abas.forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();
        mostrarsecao(a.getAttribute('href').slice(1));
    });
});

mostrarsecao('salgados');