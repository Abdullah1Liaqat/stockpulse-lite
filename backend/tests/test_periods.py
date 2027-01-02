from datetime import date
from app.services.periods import resolve_period

S, E = date(2009, 12, 1), date(2011, 12, 9)


def test_this_quarter():
    p = resolve_period("Which products generated the most revenue this quarter?", S, E)
    assert (p["date_from"], p["date_to"]) == ("2011-10-01", "2011-12-09")
    assert p["partial"] is True


def test_last_quarter():
    p = resolve_period("revenue last quarter", S, E)
    assert (p["date_from"], p["date_to"]) == ("2011-07-01", "2011-09-30")
    assert p["partial"] is False


def test_q3_2010():
    p = resolve_period("top products in Q3 2010", S, E)
    assert (p["date_from"], p["date_to"]) == ("2010-07-01", "2010-09-30")


def test_out_of_range():
    assert resolve_period("revenue in 2015", S, E)["error"] is not None


def test_explicit_dates():
    p = resolve_period("from 2011-01-01 to 2011-01-31", S, E)
    assert (p["date_from"], p["date_to"]) == ("2011-01-01", "2011-01-31")