# Entity Relationship Diagram (ERD) — Projrix

```mermaid
erDiagram
    UNIVERSITIES ||--o{ DEPARTMENTS : "has"
    UNIVERSITIES ||--o{ USERS : "enrolls"
    UNIVERSITIES ||--o{ PROJECTS : "hosts"
    DEPARTMENTS ||--o{ USERS : "contains"
    DEPARTMENTS ||--o{ PROJECTS : "owns"
    USERS ||--o{ PROJECTS : "creates"
    USERS ||--o{ BOOKMARKS : "saves"
    USERS ||--o{ REPORTS : "submits"
    PROJECTS ||--o{ BOOKMARKS : "bookmarked_in"
    PROJECTS ||--o{ REPORTS : "reported_in"
    PROJECTS ||--o{ PROJECT_IMAGES : "has"
    PROJECTS ||--o{ PROJECT_LINKS : "has"
    PROJECTS ||--o{ PROJECT_CONTRIBUTORS : "has"
    PROJECTS }o--o{ TECHNOLOGIES : "uses (via project_technologies)"

    USERS {
        int id PK
        string email UK
        string full_name
        string role
        bool is_blocked
        int profile_view_count
        int university_id FK
        int department_id FK
    }

    PROJECTS {
        int id PK
        int owner_id FK
        string title
        string status
        string approval_status
        bool is_featured
        int view_count
        int university_id FK
        int department_id FK
    }

    UNIVERSITIES {
        int id PK
        string name UK
        string city
    }

    DEPARTMENTS {
        int id PK
        int university_id FK
        string name
    }
```
