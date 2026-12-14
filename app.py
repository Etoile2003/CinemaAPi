from flask import Flask

from Routes.PageRoutes import pages_bp
from Routes.ReviewRoute import reviews_bp
from Routes.UserRoutes import users_bp
from Routes.MovieRoute import movies_bp


app = Flask(__name__)
app.register_blueprint(users_bp)
app.register_blueprint(movies_bp)
app.register_blueprint(reviews_bp)
app.register_blueprint(pages_bp)






@app.route('/')
def hello_world():  # put application's code here
    return 'Hello World!'





if __name__ == '__main__':

    app.run()
