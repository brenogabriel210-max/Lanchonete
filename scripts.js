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
            'Fanta': ['laranja', 'Uva', 'Zero'],
            'Guaraná': ['Normal', 'Zero']
        },
        tamanhos: [
            { nome: 'lata 350ml', preco: 8 },
            { nome: '600ml', preco: 10 },
            { nome: '2 litros', preco: 12 }
        ]
    }
};

const listas = {
    coxinha: ['Frango c/ catupiry', 'Frango cremoso', 'queijo c/ presunto'],
    enrolado: ['Enrolado c/ queijo', 'enrolado s/ queijo'],
    risole: ['carne', 'queijo c/ presunto'],
    agua: ['com gás', 'sem gás'],
    shake: ['Morango', 'Chocolate', 'Ovomaltine', 'Flocos'],
    suco: ['laranja', 'acerola', 'maracujá', 'abacaxi']
};

let carrinho = [];

function formatar(valor) {
    return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

function letpreco(texto) {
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
}

itenscarrinho.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const i = Number(btn.dataset.i);
    carrinho[i].qtd += btn.dataset.acao === 'mais' ? 1 : -1;
    if (carrinho[i].qtd <= 0) carrinho.splice(i, 1);
    desenharcarrinho();
});

document.querySelector('.checkout-btn').addEventListener('click', () => {
    if (carrinho.length === 0) return;

    alert('Pedido confirmado! Total: ' + totalcarrinho.textContent);
    carrinho = [];
    desenharcarrinho();
});

function escolher(texto, opcoes, aoEscolher) {
    titulo.textContent = texto;
    lista.innerHTML = '';

    opcoes.forEach(op => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = op.rotulo;
        b.addEventListener('click', () => aoEscolher(op));
        lista.appendChild(b);
    });
}

function escolhersabor(nome, preco, sabores) {
    escolher('Escolher o sabor', sabores.map(s => ({ rotulo: s })), sabor => {
        adicionar(`${nome} - ${sabor.rotulo}`, preco);
        desenharcarrinho();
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
                desenharcarrinho();
                dialog.close();
            });
        });
    });
}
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