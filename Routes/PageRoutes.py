from flask import Blueprint, jsonify, request, render_template
from DB import db
from bson.json_util import dumps
pages_bp = Blueprint("pages", __name__, url_prefix="/pages")


@pages_bp.route("dashboard", methods=["GET"])
def getReviews():
    return render_template("dashboard.html")


@pages_bp.route("/movie/<int:movie_id>")
def movieDetailsPage(movie_id):
    return render_template("movie_details.html")


@pages_bp.route("/user/<int:user_id>")
def userProfilePage(user_id):
    return render_template("user_profile.html")


