from neo4j import GraphDatabase

from . import config

_driver = None


def get_driver():
    global _driver
    if _driver is None:
        _driver = GraphDatabase.driver(
            config.NEO4J_URI, auth=(config.NEO4J_USER, config.NEO4J_PASSWORD)
        )
    return _driver


def run(query: str, **params) -> list[dict]:
    with get_driver().session(database=config.NEO4J_DATABASE or None) as s:
        return [r.data() for r in s.run(query, params)]


def write_tx(fn):
    with get_driver().session(database=config.NEO4J_DATABASE or None) as s:
        return s.execute_write(fn)


def close():
    global _driver
    if _driver is not None:
        _driver.close()
        _driver = None
