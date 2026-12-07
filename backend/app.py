from flask import Flask, jsonify

app = Flask(__name__)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "sistema": "Impulsiona Jovem",
        "status": "online",
        "mensagem": "Backend funcionando!"
    })


if __name__ == "__main__":
    app.run(debug=True)