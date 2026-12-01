
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

DATABASE = "shop.db"

def connect():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    return db

def initialize():
    with connect() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                price REAL NOT NULL,
                description TEXT,
                image_url TEXT
            )
        """)

def convert(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "price": row["price"],
        "description": row["description"],
        "imageUrl": row["image_url"]
    }

@app.route("/api/products", methods=["GET"])
def get_products():
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM products ORDER BY id DESC"
        ).fetchall()

    return jsonify([convert(row) for row in rows])

@app.route("/api/products", methods=["POST"])
def add_product():
    data = request.get_json()

    name = data.get("name", "").strip()
    price = data.get("price")

    if not name or price is None or float(price) < 0:
        return jsonify({"error": "Invalid product data"}), 400

    with connect() as db:
        cursor = db.execute("""
            INSERT INTO products
            (name, price, description, image_url)
            VALUES (?, ?, ?, ?)
        """, (
            name,
            float(price),
            data.get("description", ""),
            data.get("imageUrl", "")
        ))

        row = db.execute(
            "SELECT * FROM products WHERE id = ?",
            (cursor.lastrowid,)
        ).fetchone()

    return jsonify(convert(row)), 201

@app.route("/api/products/<int:id>", methods=["PUT"])
def update_product(id):
    data = request.get_json()

    name = data.get("name", "").strip()
    price = data.get("price")

    if not name or price is None or float(price) < 0:
        return jsonify({"error": "Invalid product data"}), 400

    with connect() as db:
        cursor = db.execute("""
            UPDATE products
            SET name=?, price=?, description=?, image_url=?
            WHERE id=?
        """, (
            name,
            float(price),
            data.get("description", ""),
            data.get("imageUrl", ""),
            id
        ))

        if cursor.rowcount == 0:
            return jsonify({"error": "Product not found"}), 404

    return jsonify({"message": "Updated successfully"})

@app.route("/api/products/<int:id>", methods=["DELETE"])
def delete_product(id):
    with connect() as db:
        cursor = db.execute(
            "DELETE FROM products WHERE id=?",
            (id,)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "Product not found"}), 404

    return "", 204

if __name__ == "__main__":
    initialize()
    app.run(port=5000, debug=True)
