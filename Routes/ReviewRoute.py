from flask import Blueprint, jsonify, request
from DB import db
from bson.json_util import dumps
reviews_bp = Blueprint("reviews", __name__, url_prefix="/reviews")


@reviews_bp.route("", methods=["GET"])
def getReviews():
    return dumps(list(db.Reviews.find({})))


@reviews_bp.route("/<int:review_id>", methods=["GET"])
def getReview(review_id):
    return dumps(list(db.Reviews.find({"reviewId": review_id})))


@reviews_bp.route("/user/<int:user_id>", methods=["GET"])
def getReviewsOfUser(user_id):
    return dumps(list(db.Reviews.find({"userId":user_id}).sort("rating")))


@reviews_bp.route("/movie/<int:movie_id>", methods=["GET"])
def getReviewsOfMovie(movie_id):
    return dumps(list(db.Reviews.find({"movieId":movie_id}).sort("rating")))


@reviews_bp.route("/movie/avg/<int:movie_id>", methods=["GET"])
def getAVGReviewsOfMovie(movie_id):
    result = list(db.Reviews.aggregate([
        {"$match": {"movieId": movie_id}},
        {"$group": {
            "_id": "$movieId",
            "averageRating": {"$avg": "$rating"}
        }}
    ]))

    return dumps({
        "averageRating": result[0]["averageRating"] if result else 0
    })

@reviews_bp.route("/top-rated", methods=["GET"])
def getTopRatedMovies():

    limit = request.args.get("limit", default=10, type=int)

    result = list(db.Reviews.aggregate([
        {
            "$group": {
                "_id": "$movieId",
                "averageRating": {"$avg": "$rating"},
                "totalReviews": {"$sum": 1}
            }
        },
        {
            "$match": {
                "totalReviews": {"$gte": 10}
            }
        },
        {
            "$sort": {
                "averageRating": -1,
                "totalReviews": -1
            }
        },
        {
            "$limit": min(max(limit, 1), 100)
        },
        {
            "$lookup": {
                "from": "Movies",
                "localField": "_id",
                "foreignField": "movieId",
                "as": "movie"
            }
        },
        {
            "$unwind": "$movie"
        },
        {
            "$project": {
                "_id": 0,
                "movieId": "$_id",
                "title": "$movie.title",
                "genres": "$movie.genres",
                "averageRating": {"$round": ["$averageRating", 2]},
                "totalReviews": 1
            }
        }
    ]))

    return dumps(result)


@reviews_bp.route("/genre-distribution")
def genre_distribution():
    pipeline = [
        {
            "$group": {
                "_id": "$movieId",
                "reviewCount": {"$sum": 1}
            }
        },
        {
            "$lookup": {
                "from": "Movies",
                "localField": "_id",
                "foreignField": "movieId",
                "as": "movie"
            }
        },
        {"$unwind": "$movie"},
        {"$unwind": "$movie.genres"},
        {
            "$group": {
                "_id": "$movie.genres",
                "count": {"$sum": "$reviewCount"}
            }
        },
        {"$sort": {"count": -1}}
    ]

    results = list(db.Reviews.aggregate(pipeline))

    return jsonify([
        {"genre": r["_id"], "count": r["count"]}
        for r in results
    ])

@reviews_bp.route("/rating-distribution")
def rating_distribution():
    pipeline = [
        {
            "$group": {
                "_id": "$rating",
                "count": {"$sum": 1}
            }
        },
        {
            "$sort": {"_id": 1}
        }
    ]

    results = list(db["Reviews"].aggregate(pipeline))

    return jsonify([
        {
            "rating": result["_id"],
            "count": result["count"]
        }
        for result in results
    ])

@reviews_bp.route("/review-activity")
def review_activity():
    pipeline = [
        {
            "$addFields": {
                "reviewDate": {
                    "$toDate": {
                        "$multiply": ["$timestamp", 1000]
                    }
                }
            }
        },
        {
            "$group": {
                "_id": {
                    "year": {"$year": "$reviewDate"},
                    "month": {"$month": "$reviewDate"}
                },
                "count": {"$sum": 1}
            }
        },
        {
            "$sort": {
                "_id.year": 1,
                "_id.month": 1
            }
        }
    ]

    results = list(db["Reviews"].aggregate(pipeline))

    return jsonify([
        {
            "year": result["_id"]["year"],
            "month": result["_id"]["month"],
            "count": result["count"]
        }
        for result in results
    ])