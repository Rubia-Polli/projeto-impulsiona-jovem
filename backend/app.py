
from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
from config.database import conectar

app = Flask(__name__)

# Caminhos do projeto
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

print("CAMINHO BASE:", BASE_DIR)
print("CAMINHO FRONTEND:", FRONTEND_DIR)
print("ARQUIVO QUIZ:", FRONTEND_DIR / "quiz.html")


# =========================
# PÁGINAS DO FRONTEND
# =========================

@app.route("/")
def home():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/<path:arquivo>")
def paginas(arquivo):
    permitidos = {
        "index.html",
        "quiz.html",
        "calculadora.html",
        "cursos.html",
        "progresso.html",
        "style.css",
        "script.js"
    }

    if arquivo in permitidos:
        return send_from_directory(FRONTEND_DIR, arquivo)

    return jsonify({"erro": "Arquivo não encontrado"}), 404


# =========================
# CADASTRO DE USUÁRIOS
# =========================

@app.route("/api/usuarios", methods=["POST"])
def cadastrar_usuario():
    dados = request.get_json()

    if not dados:
        return jsonify({"erro": "Dados não enviados"}), 400

    nome = dados.get("nome")
    email = dados.get("email")

    if not nome or not email:
        return jsonify({"erro": "Nome e e-mail são obrigatórios"}), 400

    conexao = None
    cursor = None

    try:
        conexao = conectar()
        cursor = conexao.cursor(dictionary=True)

        cursor.execute(
            "SELECT id FROM usuarios WHERE email = %s",
            (email,)
        )

        usuario_existente = cursor.fetchone()

        if usuario_existente:
            return jsonify({"erro": "Este e-mail já está cadastrado"}), 409

        cursor.execute(
            """
            INSERT INTO usuarios (nome, email)
            VALUES (%s, %s)
            """,
            (nome, email)
        )

        conexao.commit()

        usuario_id = cursor.lastrowid

        return jsonify({
            "mensagem": "Usuário cadastrado com sucesso!",
            "usuario_id": usuario_id,
            "nome": nome,
            "email": email
        }), 201

    except Exception as erro:
        if conexao:
            conexao.rollback()

        print("ERRO AO CADASTRAR USUÁRIO:", erro)

        return jsonify({"erro": "Erro ao cadastrar usuário"}), 500

    finally:
        if cursor:
            cursor.close()

        if conexao:
            conexao.close()


# =========================
# LISTAGEM DE CURSOS
# =========================

@app.route("/api/cursos", methods=["GET"])
def listar_cursos():
    conexao = None
    cursor = None

    try:
        conexao = conectar()
        cursor = conexao.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, nome, descricao, categoria, link
            FROM cursos
            ORDER BY nome
            """
        )

        cursos = cursor.fetchall()

        return jsonify(cursos), 200

    except Exception as erro:
        print("ERRO AO LISTAR CURSOS:", erro)

        return jsonify({"erro": "Erro ao buscar cursos"}), 500

    finally:
        if cursor:
            cursor.close()

        if conexao:
            conexao.close()


# =========================
# REGISTRO DE RESULTADOS DO QUIZ
# =========================

@app.route("/api/quiz", methods=["POST"])
def registrar_quiz():
    dados = request.get_json()

    if not dados:
        return jsonify({"erro": "Dados não enviados"}), 400

    usuario_id = dados.get("usuario_id")
    pontuacao = dados.get("pontuacao")

    try:
        usuario_id = int(usuario_id)
        pontuacao = int(pontuacao)
    except (TypeError, ValueError):
        return jsonify({"erro": "Usuário ou pontuação inválidos"}), 400

    if usuario_id <= 0 or pontuacao < 0 or pontuacao > 3:
        return jsonify({"erro": "Dados inválidos"}), 400

    if pontuacao == 3:
        resultado = "Perfil empreendedor desenvolvido"
    elif pontuacao == 2:
        resultado = "Perfil empreendedor em desenvolvimento"
    elif pontuacao == 1:
        resultado = "Perfil empreendedor iniciante"
    else:
        resultado = "Perfil empreendedor a desenvolver"

    conexao = None
    cursor = None

    try:
        conexao = conectar()
        cursor = conexao.cursor(dictionary=True)

        cursor.execute(
            "SELECT id FROM usuarios WHERE id = %s",
            (usuario_id,)
        )

        usuario = cursor.fetchone()

        if not usuario:
            return jsonify({"erro": "Usuário não encontrado"}), 404

        cursor.execute(
            """
            INSERT INTO quiz_resultados
            (usuario_id, resultado, pontuacao)
            VALUES (%s, %s, %s)
            """,
            (usuario_id, resultado, pontuacao)
        )

        conexao.commit()

        return jsonify({
            "mensagem": "Resultado registrado com sucesso!",
            "resultado": resultado,
            "pontuacao": pontuacao
        }), 201

    except Exception as erro:
        if conexao:
            conexao.rollback()

        print("ERRO AO REGISTRAR QUIZ:", erro)

        return jsonify({"erro": "Erro ao registrar resultado"}), 500

    finally:
        if cursor:
            cursor.close()

        if conexao:
            conexao.close()


# =========================
# HISTÓRICO DE RESULTADOS
# =========================

@app.route("/api/usuarios/<int:usuario_id>/resultados", methods=["GET"])
def consultar_resultados(usuario_id):
    conexao = None
    cursor = None

    try:
        conexao = conectar()
        cursor = conexao.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT resultado, pontuacao, data_resposta
            FROM quiz_resultados
            WHERE usuario_id = %s
            ORDER BY data_resposta DESC
            """,
            (usuario_id,)
        )

        resultados = cursor.fetchall()

        for resultado in resultados:
            if resultado["data_resposta"]:
                resultado["data_resposta"] = (
                    resultado["data_resposta"].isoformat()
                )

        return jsonify(resultados), 200

    except Exception as erro:
        print("ERRO AO CONSULTAR RESULTADOS:", erro)

        return jsonify({"erro": "Erro ao consultar resultados"}), 500

    finally:
        if cursor:
            cursor.close()

        if conexao:
            conexao.close()


# =========================
# INICIALIZAÇÃO DO SERVIDOR
# =========================

if __name__ == "__main__":
    app.run(debug=True)
