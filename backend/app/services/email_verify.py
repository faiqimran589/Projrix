from sqlalchemy.orm import Session
from app.models import University


def is_university_email(email: str, db: Session) -> bool:
    """Return True when the email domain ends in .edu.pk or matches a known university domain."""
    if "@" not in email:
        return False
    domain = email.rsplit("@", 1)[1].strip().lower()
    if not domain:
        return False
    if domain.endswith(".edu.pk"):
        return True
    known_domains = [
        row[0].strip().lower()
        for row in db.query(University.email_domain)
        .filter(University.email_domain.isnot(None))
        .all()
        if row[0]
    ]
    return any(domain == kd or domain.endswith("." + kd) for kd in known_domains)
