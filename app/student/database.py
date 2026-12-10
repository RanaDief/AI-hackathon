"""Small SQLite persistence layer for synthetic learner data."""
import json
import hashlib
import sqlite3
from pathlib import Path
from uuid import uuid4


class StudentDatabase:
    def __init__(self, path: str = ":memory:"):
        self.path = f"file:hodhod-{uuid4().hex}?mode=memory&cache=shared" if path == ":memory:" else path
        self._uri = path == ":memory:"
        self._keeper = sqlite3.connect(self.path, uri=True) if self._uri else None
        if path != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._initialize()

    def _connect(self):
        db = sqlite3.connect(self.path, uri=self._uri)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
        return db

    def _initialize(self):
        with self._connect() as db:
            db.executescript("""
            CREATE TABLE IF NOT EXISTS schema_meta (schema_version INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS students (
                student_id TEXT PRIMARY KEY, nickname TEXT NOT NULL,
                interests TEXT NOT NULL DEFAULT '[]', save_progress INTEGER NOT NULL DEFAULT 1,
                teacher_share INTEGER NOT NULL DEFAULT 0, voice_consent INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS observations (
                observation_id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
                item_id TEXT NOT NULL, response TEXT NOT NULL, correctness INTEGER,
                misconception TEXT NOT NULL DEFAULT 'unknown', context TEXT NOT NULL DEFAULT '',
                attempt_number INTEGER NOT NULL DEFAULT 1, time_taken_ms INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS mastery (
                student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
                concept TEXT NOT NULL, score REAL NOT NULL DEFAULT 0,
                correct_contexts TEXT NOT NULL DEFAULT '[]', failed_attempts INTEGER NOT NULL DEFAULT 0,
                consecutive_failures INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(student_id, concept)
            );
            CREATE TABLE IF NOT EXISTS review_queue (
                review_id TEXT PRIMARY KEY, student_id TEXT REFERENCES students(student_id) ON DELETE CASCADE,
                concept TEXT NOT NULL, reason TEXT NOT NULL, evidence TEXT NOT NULL DEFAULT '[]',
                status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS web_sessions (
                session_hash TEXT PRIMARY KEY,
                student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
                current_item_id TEXT,
                attempt_number INTEGER NOT NULL DEFAULT 0,
                after_help INTEGER NOT NULL DEFAULT 0,
                completed INTEGER NOT NULL DEFAULT 0,
                started_at TEXT,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS misconceptions (
                student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
                concept TEXT NOT NULL, label TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0,
                last_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, last_item TEXT NOT NULL,
                PRIMARY KEY(student_id, concept, label)
            );
            """)
            version=db.execute("SELECT schema_version FROM schema_meta LIMIT 1").fetchone()
            if version is None:
                db.execute("INSERT INTO schema_meta(schema_version) VALUES(1)")
            elif version[0] > 1:
                raise RuntimeError(f"Database schema version {version[0]} is newer than this application.")
            else:
                db.execute("UPDATE schema_meta SET schema_version=1")
            obs_columns = {r[1] for r in db.execute("PRAGMA table_info(observations)")}
            if "attempt_number" not in obs_columns:
                db.execute("ALTER TABLE observations ADD COLUMN attempt_number INTEGER NOT NULL DEFAULT 1")
            if "time_taken_ms" not in obs_columns:
                db.execute("ALTER TABLE observations ADD COLUMN time_taken_ms INTEGER NOT NULL DEFAULT 0")
            columns = {r[1] for r in db.execute("PRAGMA table_info(mastery)")}
            if "failed_attempts" not in columns:
                db.execute("ALTER TABLE mastery ADD COLUMN failed_attempts INTEGER NOT NULL DEFAULT 0")
            if "consecutive_failures" not in columns:
                db.execute("ALTER TABLE mastery ADD COLUMN consecutive_failures INTEGER NOT NULL DEFAULT 0")
            session_columns = {r[1] for r in db.execute("PRAGMA table_info(web_sessions)")}
            if "after_help" not in session_columns:
                db.execute("ALTER TABLE web_sessions ADD COLUMN after_help INTEGER NOT NULL DEFAULT 0")
            if "completed_at" not in session_columns:
                db.execute("ALTER TABLE web_sessions ADD COLUMN completed_at TEXT")

    def create_student(self, nickname: str, *, interests=(), save_progress=True, teacher_share=False, voice_consent=False) -> str:
        if not nickname.strip() or len(nickname) > 32:
            raise ValueError("Nickname must contain 1 to 32 characters.")
        student_id = "syn_" + uuid4().hex[:12]
        if save_progress:
            with self._connect() as db:
                db.execute("INSERT INTO students(student_id,nickname,interests,save_progress,teacher_share,voice_consent) VALUES(?,?,?,?,?,?)",
                           (student_id,nickname.strip(),json.dumps(list(interests),ensure_ascii=False),1,int(teacher_share),int(voice_consent)))
        return student_id

    def get_student(self, student_id: str):
        with self._connect() as db:
            row = db.execute("SELECT * FROM students WHERE student_id=?", (student_id,)).fetchone()
        return dict(row) if row else None

    def record_observation(self, student_id: str, item_id: str, response: str, correctness, misconception="unknown", context="", *, attempt_number=1, time_taken_ms=0, concept="unknown") -> str:
        student = self.get_student(student_id)
        if not student or not student["save_progress"]:
            return "ephemeral"
        oid = "obs_" + uuid4().hex[:12]
        with self._connect() as db:
            db.execute("INSERT INTO observations(observation_id,student_id,item_id,response,correctness,misconception,context,attempt_number,time_taken_ms) VALUES(?,?,?,?,?,?,?,?,?)",
                       (oid,student_id,item_id,response,None if correctness is None else int(correctness),misconception,context,max(1,attempt_number),max(0,time_taken_ms)))
            if misconception not in {"unknown", "none", ""}:
                db.execute("INSERT INTO misconceptions(student_id,concept,label,count,last_item) VALUES(?,?,?,1,?) ON CONFLICT(student_id,concept,label) DO UPDATE SET count=count+1,last_seen=CURRENT_TIMESTAMP,last_item=excluded.last_item",
                           (student_id,concept,misconception,item_id))
        return oid

    @staticmethod
    def _session_hash(token: str) -> str:
        return hashlib.sha256(token.encode("utf-8")).hexdigest()

    def get_or_create_web_session(self, token: str, nickname="Learner"):
        token_hash = self._session_hash(token)
        with self._connect() as db:
            row = db.execute("SELECT * FROM web_sessions WHERE session_hash=?",(token_hash,)).fetchone()
        if row:
            return dict(row)
        student_id = self.create_student(nickname, save_progress=True)
        with self._connect() as db:
            db.execute("INSERT INTO web_sessions(session_hash,student_id) VALUES(?,?)",(token_hash,student_id))
            row = db.execute("SELECT * FROM web_sessions WHERE session_hash=?",(token_hash,)).fetchone()
        return dict(row)

    def web_session(self, token: str):
        with self._connect() as db:
            row = db.execute("SELECT * FROM web_sessions WHERE session_hash=?",(self._session_hash(token),)).fetchone()
        return dict(row) if row else None

    def update_web_session(self, token: str, *, current_item_id=None, attempt_number=None, after_help=None, completed=None, started_at=None):
        session = self.web_session(token)
        if not session:
            raise KeyError("Unknown learning session")
        with self._connect() as db:
            db.execute("UPDATE web_sessions SET current_item_id=?,attempt_number=?,after_help=?,completed=?,started_at=?,completed_at=CASE WHEN ?=1 THEN CURRENT_TIMESTAMP ELSE completed_at END,updated_at=CURRENT_TIMESTAMP WHERE session_hash=?",
                (current_item_id if current_item_id is not None else session["current_item_id"],
                 attempt_number if attempt_number is not None else session["attempt_number"],
                 int(after_help) if after_help is not None else session["after_help"],
                 int(completed) if completed is not None else session["completed"],
                 started_at if started_at is not None else session["started_at"],
                 int(completed) if completed is not None else session["completed"],self._session_hash(token)))
        return self.web_session(token)

    def misconceptions(self, student_id: str, concept: str | None = None):
        query="SELECT * FROM misconceptions WHERE student_id=?"
        params=[student_id]
        if concept:
            query += " AND concept=?"; params.append(concept)
        with self._connect() as db:
            return [dict(r) for r in db.execute(query,params)]

    def review_items(self, *, status="open"):
        with self._connect() as db:
            return [dict(r) for r in db.execute("SELECT * FROM review_queue WHERE status=? ORDER BY created_at",(status,))]

    def resolve_review(self, review_id: str, resolution: str):
        with self._connect() as db:
            cur=db.execute("UPDATE review_queue SET status=? WHERE review_id=? AND status='open'",(f"resolved:{resolution[:80]}",review_id))
            return cur.rowcount == 1

    def observations(self, student_id: str):
        with self._connect() as db:
            return [dict(r) for r in db.execute("SELECT * FROM observations WHERE student_id=? ORDER BY created_at, observation_id", (student_id,))]

    def update_mastery(self, student_id: str, concept: str, score: float, correct_contexts=()):
        if not self.get_student(student_id):
            return
        with self._connect() as db:
            db.execute("INSERT INTO mastery(student_id,concept,score,correct_contexts) VALUES(?,?,?,?) ON CONFLICT(student_id,concept) DO UPDATE SET score=excluded.score,correct_contexts=excluded.correct_contexts",
                       (student_id,concept,max(0,min(1,score)),json.dumps(list(correct_contexts),ensure_ascii=False)))

    def learning_state(self, student_id: str, concept: str):
        with self._connect() as db:
            row = db.execute("SELECT * FROM mastery WHERE student_id=? AND concept=?",(student_id,concept)).fetchone()
        if not row:
            return {"score":0.0,"correct_contexts":[],"failed_attempts":0,"consecutive_failures":0}
        state = dict(row)
        state["correct_contexts"] = json.loads(state["correct_contexts"])
        return state

    def apply_learning_observation(self, student_id: str, concept: str, *, correct: bool, after_help: bool, context: str):
        from app.student.student_model import LearnerConceptState, update_mastery
        if not self.get_student(student_id):
            return {"score":0.0,"correct_contexts":[],"failed_attempts":0,"consecutive_failures":0}
        current = self.learning_state(student_id,concept)
        state = LearnerConceptState(current["score"],current["correct_contexts"])
        update_mastery(state,correct=correct,after_help=after_help,context=context)
        failed = 0 if correct else current["failed_attempts"] + 1
        consecutive = 0 if correct else current["consecutive_failures"] + 1
        with self._connect() as db:
            db.execute("INSERT INTO mastery(student_id,concept,score,correct_contexts,failed_attempts,consecutive_failures) VALUES(?,?,?,?,?,?) ON CONFLICT(student_id,concept) DO UPDATE SET score=excluded.score,correct_contexts=excluded.correct_contexts,failed_attempts=excluded.failed_attempts,consecutive_failures=excluded.consecutive_failures",
                (student_id,concept,state.score,json.dumps(state.correct_contexts,ensure_ascii=False),failed,consecutive))
        return {"score":state.score,"correct_contexts":state.correct_contexts,"failed_attempts":failed,"consecutive_failures":consecutive}

    def add_review(self, student_id: str, concept: str, reason: str, evidence=()) -> str:
        rid = "rev_" + uuid4().hex[:12]
        with self._connect() as db:
            db.execute("INSERT INTO review_queue(review_id,student_id,concept,reason,evidence) VALUES(?,?,?,?,?)",
                       (rid,student_id,concept,reason,json.dumps(list(evidence),ensure_ascii=False)))
        return rid

    def delete_student(self, student_id: str) -> bool:
        with self._connect() as db:
            cur = db.execute("DELETE FROM students WHERE student_id=?", (student_id,))
            return cur.rowcount > 0
