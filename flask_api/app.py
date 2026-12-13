from flask import Flask, jsonify, request

app = Flask(__name__)

# Dane demonstracyjne przechowywane w pamięci
tasks = [
    {"id": 1, "title": "Nauczyć się Pythona", "completed": False},
    {"id": 2, "title": "Poznać podstawy Flask", "completed": False},
    {"id": 3, "title": "Przygotować projekt", "completed": True},
]


# Pomocnicza funkcja wyszukująca zadanie po identyfikatorze
def find_task(task_id):
    for task in tasks:
        if task["id"] == task_id:
            return task
    return None


# GET – pobranie wszystkich zadań
@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    return jsonify(tasks), 200


# GET – pobranie jednego zadania
@app.route("/api/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id):
    task = find_task(task_id)
    if task is None:
        return jsonify({"error": "Nie znaleziono zadania"}), 404
    return jsonify(task), 200


# POST – dodanie nowego zadania
@app.route("/api/tasks", methods=["POST"])
def add_task():
    data = request.get_json(silent=True)
    if not data or not isinstance(data.get("title"), str):
        return jsonify({"error": "Pole title jest wymagane"}), 400

    title = data["title"].strip()
    if not title:
        return jsonify({"error": "Tytuł nie może być pusty"}), 400

    new_id = max([task["id"] for task in tasks], default=0) + 1
    new_task = {
        "id": new_id,
        "title": title,
        "completed": False,
    }
    tasks.append(new_task)
    return jsonify(new_task), 201


# PUT – aktualizacja istniejącego zadania
@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    task = find_task(task_id)
    if task is None:
        return jsonify({"error": "Nie znaleziono zadania"}), 404

    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Wymagane są dane JSON"}), 400

    if "title" in data:
        if not isinstance(data["title"], str) or not data["title"].strip():
            return jsonify({"error": "Niepoprawny tytuł"}), 400
        task["title"] = data["title"].strip()

    if "completed" in data:
        if not isinstance(data["completed"], bool):
            return jsonify({"error": "completed musi mieć wartość true lub false"}), 400
        task["completed"] = data["completed"]

    return jsonify(task), 200


# DELETE – usunięcie zadania
@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    task = find_task(task_id)
    if task is None:
        return jsonify({"error": "Nie znaleziono zadania"}), 404

    tasks.remove(task)
    return jsonify({"message": "Zadanie zostało usunięte"}), 200


if __name__ == "__main__":
    app.run(debug=True)