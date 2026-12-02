# test_neo4j.py
import os, sys, logging
from dotenv import load_dotenv
from neo4j import GraphDatabase

handler = logging.StreamHandler(sys.stdout)
handler.setLevel(logging.DEBUG)
log = logging.getLogger("neo4j")
log.addHandler(handler)
log.setLevel(logging.DEBUG)

load_dotenv(override=True)
user = os.getenv("NEO4J_USERNAME")
pwd = os.getenv("NEO4J_PASSWORD")
iid = os.getenv("NEO4J_DATABASE")

for scheme in ["bolt+s", "neo4j+s", "bolt+ssc"]:
    uri = f"{scheme}://{iid}.databases.neo4j.io"
    d = GraphDatabase.driver(uri, auth=(user, pwd))
    try:
        with d.session(database=iid) as s:
            print("✅", uri, s.run("RETURN 1 AS x").single()["x"])
    except Exception as e:
        print("❌", uri, type(e).__name__, e, "| cause:", repr(e.__cause__))
    finally:
        d.close()