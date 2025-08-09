from flask import Flask, jsonify, request
import os
import psycopg2
from dotenv import load_dotenv
from flask_cors import CORS

# Cargar variables de entorno
load_dotenv()

app = Flask(__name__)
# Habilitar CORS global (incluye frontend en http://localhost:3000 o 5500)
CORS(app, resources={r"/*": {"origins": "*"}})

def get_db_connection():
    return psycopg2.connect(
        host=os.getenv("DB_HOST"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        port=os.getenv("DB_PORT")
    )

# Añadir headers CORS a todas las respuestas (incluye preflight)
@app.after_request
def add_cors_headers(resp):
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS"
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return resp

@app.route("/")
def raiz():
    return jsonify({"mensaje": "Bienvenido a la API de alumnos"})

@app.route("/alumnos", methods=["GET"])
def listar():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT id, nombre, apellido, edad, curso FROM alumno ORDER BY id")
    filas = cur.fetchall()
    cur.close()
    conn.close()

    data = [
        {"id": f[0], "nombre": f[1], "apellido": f[2], "edad": f[3], "curso": f[4]}
        for f in filas
    ]
    return jsonify(data), 200

@app.route("/buscar/<int:id>", methods=["GET"])
def buscar(id):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT id, nombre, apellido, edad, curso FROM alumno WHERE id=%s", (id,))
    f = cur.fetchone()
    cur.close()
    conn.close()

    if not f:
        return jsonify({"mensaje": "Alumno no encontrado"}), 404

    return jsonify({"id": f[0], "nombre": f[1], "apellido": f[2], "edad": f[3], "curso": f[4]}), 200

@app.route("/agregar", methods=["POST", "OPTIONS"])
def agregar():
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json(force=True)
    nombre = data.get("nombre")
    apellido = data.get("apellido")
    edad = data.get("edad")
    curso = data.get("curso")

    if not nombre or not apellido or edad is None or not curso:
        return jsonify({"mensaje": "Datos incompletos"}), 400

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO alumno (nombre, apellido, edad, curso) VALUES (%s, %s, %s, %s)",
        (nombre, apellido, int(edad), curso)
    )
    conn.commit()
    cur.close()
    conn.close()

    return jsonify({"mensaje": "Alumno agregado correctamente"}), 201

@app.route("/actualizar/<int:id>", methods=["PUT", "OPTIONS"])
def actualizar(id):
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json(force=True)
    nombre = data.get("nombre")
    apellido = data.get("apellido")
    edad = data.get("edad")
    curso = data.get("curso")

    if not nombre or not apellido or edad is None or not curso:
        return jsonify({"mensaje": "Datos incompletos"}), 400

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE alumno
           SET nombre=%s, apellido=%s, edad=%s, curso=%s
         WHERE id=%s
    """, (nombre, apellido, int(edad), curso, id))
    conn.commit()
    cur.close()
    conn.close()

    return jsonify({"mensaje": "Alumno actualizado correctamente"}), 200

@app.route("/eliminar/<int:id>", methods=["DELETE", "OPTIONS"])
def eliminar(id):
    if request.method == "OPTIONS":
        return ("", 204)

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM alumno WHERE id=%s", (id,))
    conn.commit()
    cur.close()
    conn.close()

    return jsonify({"mensaje": "Alumno eliminado correctamente"}), 200

if __name__ == "__main__":
    # Ejecuta en 127.0.0.1:4000
    app.run(debug=True, port=4000)
