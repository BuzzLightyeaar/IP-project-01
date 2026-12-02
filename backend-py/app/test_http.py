# test_http.py
import os, base64, json, urllib.request
from dotenv import load_dotenv

load_dotenv(override=True)
user, pwd, iid = os.getenv("NEO4J_USERNAME"), os.getenv("NEO4J_PASSWORD"), os.getenv("NEO4J_DATABASE")

req = urllib.request.Request(
    f"https://{iid}.databases.neo4j.io/db/{iid}/query/v2",
    data=json.dumps({"statement": "MATCH (n) RETURN count(n) AS c"}).encode(),
    headers={
        "Content-Type": "application/json",
        "Authorization": "Basic " + base64.b64encode(f"{user}:{pwd}".encode()).decode(),
    },
)
try:
    print("✅", urllib.request.urlopen(req, timeout=20).read().decode())
except Exception as e:
    print("❌", e, getattr(e, "read", lambda: b"")()[:200])