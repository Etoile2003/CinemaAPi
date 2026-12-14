
import pymongo

from pymongo import MongoClient, ReadPreference

MONGO_STRING = "mongodb://localhost:27020,localhost:27021,localhost:27022/?replicaSet=rs0"

client = MongoClient(MONGO_STRING)
db = client.get_database(
    "Cinema",
    read_preference=ReadPreference.SECONDARY_PREFERRED
)
print(db)