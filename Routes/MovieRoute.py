import re

from flask import Blueprint, jsonify, request
from DB import db
from bson.json_util import dumps
movies_bp = Blueprint("movies", __name__, url_prefix="/movies")

@movies_bp.route("", methods=["GET"])
def getMovies():
    return dumps(list(db.Movies.find({})))




@movies_bp.route("/<int:movieId>", methods=["GET"])
def getMovie(movieId):
    movie = db.Movies.find_one({"movieId": movieId})

    if movie is None:
        return jsonify({"error": "Movie not found"}), 404

    return dumps(movie)


@movies_bp.route("/search", methods=["GET"])
def searchMovies():

    name = request.args.get("name", "")

    movies = db.Movies.find(
        {
            "title": {
                "$regex": re.escape(name),
                "$options": "i"
            }
        }
    ).limit(10)

    return dumps(list(movies))

@movies_bp.route("/genre-distribution", methods=["GET"])
def movies_genre_distribution():
    pipeline = [
        {
            "$unwind": "$genres"
        },
        {
            "$group": {
                "_id": "$genres",
                "count": {"$sum": 1}
            }
        },
        {
            "$sort": {"count": -1}
        }
    ]

    results = list(db["Movies"].aggregate(pipeline))

    return jsonify([
        {
            "genre": result["_id"],
            "count": result["count"]
        }
        for result in results
    ])


# @users_bp.route("getByCountry/<country>", methods=["GET"])
# def getUserByCountry(country):
#     return dumps(list(db.Movies.find({"country": country})))