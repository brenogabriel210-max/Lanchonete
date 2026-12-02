import json
from datetime import datetime
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__)
ARQUIVO = 'pedidos.json'


def ler_pedidos():
    try:
        with open(ARQUIVO, encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return []


@app.route('/')
def inicio():
    return send_from_directory('.', 'index.html')


@app.route('/<arquivo>')
def estaticos(arquivo):
    if arquivo in ('file.css', 'scripts.js'):
        return send_from_directory('.', arquivo)
    return '', 404


@app.route('/pedido', methods=['POST'])
def novo_pedido():
    itens = request.get_json().get('itens', [])
    if not itens:
        return jsonify(erro='Pedido vazio'), 400

    pedidos = ler_pedidos()
    pedido = {
        'numero': len(pedidos) + 1,
        'hora': datetime.now().strftime('%d/%m/%Y %H:%M'),
        'itens': itens,
        'total': sum(i['preco'] * i['qtd'] for i in itens)
    }
    pedidos.append(pedido)

    with open(ARQUIVO, 'w', encoding='utf-8') as f:
        json.dump(pedidos, f, ensure_ascii=False, indent=2)

    return jsonify(numero=pedido['numero'], total=pedido['total'])


@app.route('/pedidos')
def listar():
    return jsonify(ler_pedidos())


if __name__ == '__main__':
    app.run(debug=True)