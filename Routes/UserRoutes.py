from flask import Blueprint, jsonify, request
from DB import db
from bson.json_util import dumps
users_bp = Blueprint("users", __name__, url_prefix="/users")

@users_bp.route("", methods=["GET"])
def getUsers():
    return dumps(list(db.Users.find({})))




@users_bp.route("/<int:user_id>", methods=["GET"])
def getUser(user_id):
    user = db.Users.find_one({"userId": user_id})

    if user is None:
        return jsonify({"error": "User not found"}), 404

    return dumps(user)


@users_bp.route("getByCountry/<country>", methods=["GET"])
def getUserByCountry(country):
    return dumps(list(db.Users.find({"country": country})))


@users_bp.route("/profile/<int:user_id>", methods=["GET"])
def getUserProfile(user_id):

    user = db.Users.find_one(
        {"userId": user_id},
        {"_id": 0}
    )

    if user is None:
        return jsonify({"error": "User not found"}), 404

    reviews = list(db.Reviews.aggregate([
        {"$match": {"userId": user_id}},
        {
            "$lookup": {
                "from": "Movies",
                "localField": "movieId",
                "foreignField": "movieId",
                "as": "movie"
            }
        },
        {
            "$unwind": {
                "path": "$movie",
                "preserveNullAndEmptyArrays": True
            }
        },
        {
            "$project": {
                "_id": 0,
                "reviewId": 1,
                "movieId": 1,
                "rating": 1,
                "timestamp": 1,
                "movieTitle": "$movie.title",
                "genres": "$movie.genres"
            }
        }
    ]))

    total_reviews = len(reviews)

    average_rating = (
        sum(r["rating"] for r in reviews) / total_reviews
        if total_reviews else 0
    )

    return dumps({
        "user": user,
        "totalReviews": total_reviews,
        "averageRating": round(average_rating, 2),
        "reviews": reviews
    })

@users_bp.route("/activity", methods=["GET"])
def getUserActivity():

    limit = request.args.get("limit", default=10, type=int)
    limit = min(max(limit, 5), 50)

    pipeline = [
        {
            "$group": {
                "_id": "$userId",
                "totalReviews": {"$sum": 1},
                "averageRating": {"$avg": "$rating"}
            }
        },
        {
            "$sort": {
                "totalReviews": -1
            }
        },
        {
            "$limit": limit
        },
        {
            "$lookup": {
                "from": "Users",
                "localField": "_id",
                "foreignField": "userId",
                "as": "user"
            }
        },
        {
            "$unwind": {
                "path": "$user",
                "preserveNullAndEmptyArrays": True
            }
        },
        {
            "$project": {
                "_id": 0,
                "userId": "$_id",
                "displayName": {
                    "$ifNull": ["$user.displayName", "Unknown User"]
                },
                "totalReviews": 1,
                "averageRating": {
                    "$round": ["$averageRating", 2]
                }
            }
        }
    ]

    results = list(db.Reviews.aggregate(pipeline))

    return jsonify(results)