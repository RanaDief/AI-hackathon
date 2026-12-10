"""Local Arabic learning UI wired to persistent session and student state."""
from datetime import datetime, timezone
from html import escape
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, HTTPServer
from secrets import token_urlsafe
from urllib.parse import parse_qs, urlencode
from pathlib import Path

from app.agent.graph import run_learning_step
from app.assessment.items import FRACTION_ITEMS
from app.assessment.answer_checker import is_numeric_answer
from app.config.settings import settings
from app.curriculum.embeddings import TestHashEmbedder
from app.curriculum.models import CurriculumChunk
from app.curriculum.retrieval import CurriculumRetriever
from app.curriculum.catalog import discover_lessons, serving_chunks, load_chunks
from app.curriculum.retrieval import ChromaCurriculumIndex
from app.llm.factory import get_provider
from app.student.database import StudentDatabase


def synthetic_fraction_chunks():
    return [CurriculumChunk(chunk_id="synthetic://fractions:1:0",grade=4,subject="Mathematics",lesson="Fractions",
        concept="fraction_parts",learning_objective="Represent selected equal parts as a fraction",textbook_title="Synthetic demonstration fixture",
        textbook_edition="not an official textbook",page_number=1,source_file="synthetic://demo",review_status="synthetic",
        text="البسط يمثل الأجزاء المختارة. ويمثل المقام الأجزاء المتساوية كلها.")]


def home_page():
    return """<title>هدهد AI</title><style>body{font-family:Tahoma,Arial,sans-serif;background:#f5f8f4;color:#173b32;max-width:760px;margin:2rem auto;padding:1rem;line-height:1.9}main,section{background:white;border-radius:16px;padding:1.5rem;margin:1rem 0;box-shadow:0 8px 28px #173b3218}.tag{background:#fff1c2;padding:.5rem .8rem;border-radius:9px}input,button{font:inherit;padding:.6rem;border-radius:8px}input{border:1px solid #8aa69c}button{background:#16745a;color:white;border:0;cursor:pointer}a{color:#126a53}</style>
<main><h1>مرحبًا بك في هدهد!</h1><p>اختر مادة أو استعرض المنهج المستخرج ومراجعته.</p>
<section><h2>الرياضيات</h2><p><a href="/subject/mathematics">دروس كتاب الرياضيات الفعلية وحالة مراجعتها</a></p><p><a href="/lesson/fractions">الكسور في المنهج المعتمد</a></p><form method="post" action="/start"><label><input type="checkbox" name="save_progress" value="yes"> أوافق على حفظ تقدّمي محليًا على هذا الجهاز.</label><p><button name="subject" value="fractions">تدريب الكسور الاصطناعي (للتجربة فقط)</button></p></form></section>
<section><h2>الدراسات الاجتماعية</h2><p><a href="/subject/social-studies">دروس كتاب الدراسات الاجتماعية</a></p><p><a href="/lesson/nile">موضوع نهر النيل</a></p></section>
<p><a href="/curriculum/review">مراجعة المحتوى المستخرج للمعلم</a> · <a href="/progress">متابعة تقدّمي</a></p></main>"""


def subject_page(subject, chunks):
    items=[item for item in discover_lessons(chunks) if item["subject"].casefold()==subject.casefold()]
    if not items:
        return "<main><h1>لا توجد سجلات لهذا المنهج.</h1><a href='/curriculum/review'>مراجعة ملفات المصدر</a></main>"
    rows=[]
    for item in items:
        pages=f"{item['pages'][0]}–{item['pages'][-1]}" if len(item["pages"])>1 else str(item["pages"][0])
        printed=(f" (الكتاب ص. {item['printed_pages'][0]}–{item['printed_pages'][-1]})" if item["printed_pages"] else "")
        status="بانتظار مراجعة المعلّم" if item["review_status"]!="reviewed" else "مُراجع"
        link=f"/curriculum/review?{urlencode({'lesson_id':item['lesson_id'] or ''})}"
        rows.append(f"<li><a href='{link}'>{escape(item['lesson'])}</a> — صفحات PDF {pages}{printed}؛ {status}</li>")
    notes=""
    if subject.casefold()=="mathematics":
        notes="<p>الملف المقدم إنجليزي. لم يظهر درس مستقل للكسور في صفحة المحتويات؛ تدريب الكسور المتاح للتجربة اصطناعي.</p>"
    return f"<main><h1>{escape(subject)}</h1>{notes}<p>المصدر المستخرج غير معتمد للطلاب حتى يراجعه معلّم.</p><ul>{''.join(rows)}</ul><a href='/'>الرئيسية</a></main>"


def curriculum_review_page(chunks, lesson_id=None):
    lessons=discover_lessons(chunks)
    if lesson_id:
        selected=[c for c in chunks if c.lesson_id==lesson_id]
        if not selected:
            return "<main><h1>لم يتم العثور على هذا الدرس.</h1><a href='/curriculum/review'>قائمة الدروس</a></main>"
        pieces=[]
        for chunk in selected:
            printed=f"، صفحة الكتاب {chunk.printed_page_number}" if chunk.printed_page_number else ""
            pieces.append(f"<section><h2>PDF ص. {chunk.page_number}{printed}</h2><p>{escape(chunk.text)}</p><small>{escape(chunk.source_file)} · {escape(chunk.textbook_title)} · {escape(chunk.textbook_edition)} · {escape(chunk.review_status)}</small></section>")
        return f"<main><div class='tag'>عرض للمراجعة فقط؛ المحتوى غير متاح للطالب قبل موافقة المعلّم.</div><h1>{escape(selected[0].lesson)}</h1>{''.join(pieces)}<a href='/curriculum/review'>قائمة الدروس</a></main>"
    rows=[]
    for lesson in lessons:
        link=f"/curriculum/review?{urlencode({'lesson_id':lesson['lesson_id'] or ''})}"
        rows.append(f"<li><a href='{link}'>{escape(lesson['subject'])}: {escape(lesson['lesson'])}</a> — {len(lesson['pages'])} صفحة، {lesson['chunk_count']} مقطع، الحالة: {escape(lesson['review_status'])}</li>")
    return f"<main><div class='tag'>مراجعة المصدر مطلوبة قبل عرضه للطلاب.</div><h1>مراجعة المنهج المستخرج</h1><ul>{''.join(rows)}</ul><a href='/'>الرئيسية</a></main>"


def curriculum_topic_page(title, *, index, topic_id, subject):
    if index is None:
        return "<main><h1>المصدر موجود في مساحة المراجعة، ولم يُعتمد للفصل بعد.</h1><p>لن نعرض معلومات غير مراجعة. افتح قائمة الدروس لمراجعة النص والصفحات.</p><a href='/curriculum/review'>مراجعة النص المستخرج</a></main>"
    result=index.search(grade=4,subject=subject,topic_id=topic_id,
                        query="نهر النيل المياه العذبة الزراعة الاستقرار",top_k=5)
    if result.status!="GROUNDED":
        return "<main><h1>لا توجد مادة معتمدة وموثقة لهذا الدرس.</h1><a href='/curriculum/review'>مراجعة النص المستخرج</a></main>"
    evidence=[]
    for item in result.results:
        m=item["metadata"]
        cite=f"{m.get('textbook_title','')}، {m.get('textbook_edition','')}، {m.get('lesson','')}، صفحة الكتاب {m.get('printed_page_number') or m.get('page_number')} (PDF {m.get('page_number')})"
        evidence.append(f"<section><p>{escape(item['text'])}</p><small>{escape(cite)}</small></section>")
    return f"<main><h1>{escape(title)}</h1><div class='tag'>مقتطفات مباشرة من المنهج المعتمد؛ كل فقرة تحمل مرجع الصفحة.</div>{''.join(evidence)}<a href='/'>الرئيسية</a></main>"


def question_page(item, *, error=""):
    error_html = f"<p role='alert'>{escape(error)}</p>" if error else ""
    return f"<main><div class='tag'>سؤال تدريبي اصطناعي، وليس من مصدر رسمي.</div>{error_html}<h1>الرياضيات: الكسور</h1><p>{escape(item.question)}</p><form method='post' action='/answer' onsubmit=\"this.querySelector('button').disabled=true;this.querySelector('button').textContent='جارٍ التحقق…'\"><label for='answer'>إجابتك:</label> <input id='answer' name='answer' maxlength='40' required autocomplete='off'><button>إرسال الإجابة</button></form></main>"


def result_page(result, next_item=None):
    if result.get("status") == "NO_GROUNDING":
        return "<main><h1>لا تتوفر مادة موثقة لهذا الدرس.</h1><a href='/'>العودة</a></main>"
    if result.get("status") != "COMPLETE":
        return "<main><h1>تعذّر إكمال الخطوة.</h1><a href='/progress'>عرض التقدم</a></main>"
    intro = "أحسنت! إجابتك صحيحة." if result["correct"] else "محاولة جيدة! لنتعلّم الفكرة خطوة خطوة."
    content = result.get("learner_content") or {}
    steps = "".join(f"<li>{escape(step)}</li>" for step in content.get("steps", []))
    action = escape(result.get("selected_action", ""))
    reason = escape(result.get("reason", ""))
    evidence = "، ".join(escape(x) for x in result.get("evidence_chunk_ids", []))
    activity = result.get("activity") or {}
    activity_html = ""
    if activity:
        target = escape(activity.get("target_fraction", "3/4"))
        activity_html = f"<section><h2>نشاط: بيتزا الكسر</h2><p>{escape(activity.get('instruction',''))}</p><p>اختر الكسر الذي يمثّل الأجزاء المطلوبة.</p><form method='post' action='/activity'><input type='hidden' name='target' value='{target}'><select name='choice'><option value='3/4'>٣/٤</option><option value='4/3'>٤/٣</option></select><button>تحقّق من النشاط</button></form></section>"
    next_html = f"<section><h2>سؤال متابعة</h2><p>{escape(next_item.question)}</p><a href='/question'>ابدأ سؤال المتابعة</a></section>" if next_item else "<section><h2>انتهت هذه الجلسة</h2><a href='/progress'>عرض تقدّمي المحفوظ</a></section>"
    return f"<main><div class='tag'>الدليل الاصطناعي المستخدم: {evidence}</div><h1>{intro}</h1><ul>{steps}</ul>{activity_html}<p>الخطوة التالية: {action}</p><p>{reason}</p>{next_html}<a href='/progress'>تقدّمي</a></main>"


def activity_page(correct: bool, next_item):
    feedback = "أحسنت، اختيارك صحيح." if correct else "لا بأس، راجع ترتيب البسط والمقام ثم جرّب السؤال التالي."
    nxt = f"<p>{escape(next_item.question)}</p><a href='/question'>تابع السؤال</a>" if next_item else "<a href='/progress'>عرض التقدم</a>"
    return f"<main><h1>{feedback}</h1>{nxt}</main>"


def progress_page(db: StudentDatabase, student_id: str):
    states = []
    concepts = {item.concept for item in FRACTION_ITEMS}
    for concept in concepts:
        state = db.learning_state(student_id,concept)
        states.append(f"<li>{escape(concept)}: {state['score']:.2f}</li>")
    observations = db.observations(student_id)
    misconceptions = db.misconceptions(student_id)
    history = "".join(f"<li>{escape(x['item_id'])}: {'صحيح' if x['correctness'] else 'يحتاج إلى مراجعة'} — {x['time_taken_ms']} مللي ثانية</li>" for x in observations)
    labels = "، ".join(escape(f"{x['label']} ({x['count']})") for x in misconceptions) or "لا توجد بعد"
    return f"<main><h1>تقدّمي في هذه الجلسة</h1><h2>الإتقان</h2><ul>{''.join(states)}</ul><h2>الالتباسات المسجلة</h2><p>{labels}</p><h2>المحاولات</h2><ul>{history}</ul><form method='post' action='/profile/delete'><button>احذف ملف التعلّم</button></form><a href='/'>العودة</a></main>"


def review_page(db: StudentDatabase):
    rows=[]
    for item in db.review_items():
        evidence=escape(item.get("evidence", "[]"))
        rows.append(f"<section><h2>{escape(item['concept'])}</h2><p>{escape(item['reason'])}</p><p>{evidence}</p><form method='post' action='/review/resolve'><input type='hidden' name='review_id' value='{escape(item['review_id'])}'><label>قرار المراجع: <input name='resolution' maxlength='80' required></label><button>إغلاق المراجعة</button></form></section>")
    body="".join(rows) or "<p>لا توجد حالات مفتوحة.</p>"
    return f"<main><h1>مراجعة المعلّم</h1>{body}<a href='/'>العودة</a></main>"


class Handler(BaseHTTPRequestHandler):
    db: StudentDatabase | None = None
    retriever: CurriculumRetriever | None = None
    provider = None
    review_chunks = []
    curriculum_index = None
    ephemeral_sessions = {}

    def _token(self, create=False):
        cookie = SimpleCookie(self.headers.get("Cookie", ""))
        morsel = cookie.get("hodhod_session")
        token = morsel.value if morsel else None
        if create and not token:
            token = token_urlsafe(32)
        return token

    def _session(self, *, create=False):
        token = self._token(create=create)
        if not token:
            return token, None
        db=self._db_for(token)
        if db is None:
            return token,None
        session = db.web_session(token)
        if session is None and create:
            session = db.get_or_create_web_session(token)
        return token, session

    def _db_for(self,token):
        ephemeral=self.ephemeral_sessions.get(token)
        return ephemeral["db"] if ephemeral else self.db

    def do_GET(self):
        if self.path == "/":
            self._send(home_page()); return
        route, _, query = self.path.partition("?")
        query_values=parse_qs(query)
        token, session = self._session()
        if route in {"/nile", "/lesson/nile"}:
            self._send(curriculum_topic_page("نهر النيل",index=self.curriculum_index,topic_id="nile_river",subject="Social Studies")); return
        if route == "/lesson/fractions":
            self._send(curriculum_topic_page("الكسور",index=self.curriculum_index,topic_id="fractions",subject="Mathematics")); return
        if route == "/subject/mathematics":
            self._send(subject_page("Mathematics",self.review_chunks)); return
        if route == "/subject/social-studies":
            self._send(subject_page("Social Studies",self.review_chunks)); return
        if route == "/curriculum/review":
            self._send(curriculum_review_page(self.review_chunks,query_values.get("lesson_id",[None])[0])); return
        if route == "/review":
            self._send(review_page(self.db)); return
        if route == "/progress":
            if not session:
                self._send("<main><p>ابدأ جلسة لعرض التقدم المحفوظ.</p><a href='/'>البدء</a></main>"); return
            self._send(progress_page(self._db_for(token),session["student_id"])); return
        if route == "/question":
            if not session or not session.get("current_item_id") or session["completed"]:
                self._send("<main><p>لا يوجد سؤال نشط.</p><a href='/'>ابدأ درسًا</a></main>"); return
            item = next((x for x in FRACTION_ITEMS if x.item_id == session["current_item_id"]),None)
            if not item:
                self._send("<main>تعذّر استعادة السؤال.</main>"); return
            started = datetime.now(timezone.utc).isoformat()
            self._db_for(token).update_web_session(token,started_at=started)
            self._send(question_page(item)); return
        self.send_error(404)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length > 2048:
            self.send_error(413); return
        form = parse_qs(self.rfile.read(length).decode("utf-8",errors="replace"))
        if self.path == "/start":
            subject=form.get("subject",[""])[0]
            if subject=="nile":
                self._send(curriculum_topic_page("نهر النيل",index=self.curriculum_index,topic_id="nile_river",subject="Social Studies")); return
            if subject=="mathematics":
                self._send(subject_page("Mathematics",self.review_chunks)); return
            if subject=="social_studies":
                self._send(subject_page("Social Studies",self.review_chunks)); return
            if subject!="fractions":
                self._send("<main><p>اختر مادة متاحة.</p><a href='/'>العودة</a></main>"); return
            token=token_urlsafe(32)
            save_progress=form.get("save_progress",[""])[0]=="yes"
            now=datetime.now(timezone.utc)
            for old_token,entry in list(self.ephemeral_sessions.items()):
                try: expired=(now-datetime.fromisoformat(entry["created_at"])).total_seconds()>4*60*60
                except (KeyError,ValueError): expired=True
                if expired: self.ephemeral_sessions.pop(old_token,None)
            if save_progress:
                db=self.db
            else:
                # Volatile, per-session storage allows adaptive learning without retaining progress.
                db=StudentDatabase(":memory:")
                self.ephemeral_sessions[token]={"db":db,"created_at":datetime.now(timezone.utc).isoformat()}
            session=db.get_or_create_web_session(token)
            item = FRACTION_ITEMS[0]
            session = db.update_web_session(token,current_item_id=item.item_id,attempt_number=0,after_help=False,completed=False,
                                                  started_at=datetime.now(timezone.utc).isoformat())
            self._send(question_page(item),cookie=token); return
        if self.path == "/answer":
            token, session = self._session()
            if not session or not session.get("current_item_id") or session["completed"]:
                self._send("<main><p>انتهت الجلسة أو لم يتم بدؤها.</p><a href='/'>البدء</a></main>"); return
            item = next((x for x in FRACTION_ITEMS if x.item_id == session["current_item_id"]),None)
            if not item:
                self._send("<main>تعذّر استعادة السؤال.</main>"); return
            response = form.get("answer",[""])[0][:40].strip()
            if not response:
                self._send(question_page(item,error="اكتب إجابة قصيرة من فضلك.")); return
            if item.question_type == "open_numeric" and not is_numeric_answer(response):
                self._send(question_page(item,error="اكتب عددًا أو كسرًا فقط؛ لا تضف معلومات شخصية.")); return
            try:
                started = datetime.fromisoformat(session.get("started_at") or datetime.now(timezone.utc).isoformat())
                elapsed = max(0,int((datetime.now(timezone.utc)-started).total_seconds()*1000))
                result = run_learning_step(student_id=session["student_id"],item=item,response=response,
                    retriever=self.retriever,provider=self.provider,db=self._db_for(token),attempt_number=session["attempt_number"]+1,
                    time_taken_ms=elapsed,after_help=bool(session["after_help"]))
            except Exception:
                self.log_error("learning step failed")
                self._send("<main><h1>تعذّر إكمال هذه المحاولة الآن.</h1><a href='/progress'>عرض التقدم</a></main>"); return
            if result["status"] != "COMPLETE":
                self._send(result_page(result)); return
            next_item = None
            escalation = result.get("selected_action") == "escalate"
            if not escalation:
                next_id=(result.get("next_assessment_item") or {}).get("item_id")
                next_item=next((x for x in FRACTION_ITEMS if x.item_id==next_id),None)
            completed = escalation or next_item is None or result.get("selected_action") == "advance"
            self._db_for(token).update_web_session(token,current_item_id=next_item.item_id if next_item else item.item_id,
                attempt_number=session["attempt_number"]+1,after_help=not result["correct"],completed=completed,
                started_at=None)
            self._send(result_page(result,next_item)); return
        if self.path == "/activity":
            token, session = self._session()
            choice=form.get("choice",[""])[0][:16]
            target=form.get("target",[""])[0][:16]
            from app.assessment.answer_checker import check_answer
            correct=check_answer(choice,target)
            next_item=None
            if session and not session["completed"]:
                next_item=next((x for x in FRACTION_ITEMS if x.item_id==session["current_item_id"]),None)
            self._send(activity_page(correct,next_item)); return
        if self.path == "/profile/delete":
            token,session=self._session()
            if session:
                db=self._db_for(token)
                db.delete_student(session["student_id"])
                self.ephemeral_sessions.pop(token,None)
            self._send("<main><h1>حُذف ملف التعلّم.</h1><a href='/'>العودة</a></main>",clear_cookie=True); return
        if self.path == "/review/resolve":
            review_id=form.get("review_id",[""])[0][:40]
            resolution=form.get("resolution",[""])[0][:80]
            resolved=self.db.resolve_review(review_id,resolution) if review_id and resolution else False
            self._send("<main><p>تم تحديث حالة المراجعة.</p><a href='/review'>عودة إلى قائمة المراجعة</a></main>" if resolved else "<main><p>تعذر تحديث المراجعة.</p><a href='/review'>العودة</a></main>"); return
        self.send_error(404)

    def log_error(self,message):
        # Keep learner input out of logs.
        import logging
        logging.getLogger(__name__).error("%s",message)

    def _send(self, body, *, cookie=None, clear_cookie=False):
        payload=("<!doctype html><html lang='ar' dir='rtl'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"+body+"</html>").encode("utf-8")
        self.send_response(200); self.send_header("Content-Type","text/html; charset=utf-8"); self.send_header("Content-Length",str(len(payload)))
        self.send_header("Cache-Control","no-store")
        if cookie:
            self.send_header("Set-Cookie",f"hodhod_session={cookie}; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000")
        elif clear_cookie:
            self.send_header("Set-Cookie","hodhod_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0")
        self.end_headers(); self.wfile.write(payload)

    def log_message(self,fmt,*args):
        return


def serve(host="127.0.0.1", port=8000, db_path=None):
    if host not in {"127.0.0.1","localhost"}:
        raise ValueError("For safety, the development UI binds to loopback only.")
    db=StudentDatabase(db_path or settings.database_path)
    Handler.db=db
    Handler.provider=get_provider(settings)
    chunks=synthetic_fraction_chunks()
    Handler.retriever=CurriculumRetriever(chunks,TestHashEmbedder(),threshold=0.01)
    review_dir=Path(settings.curriculum_path)/"review"
    Handler.review_chunks=[]
    for file in (review_dir/"math_chunks.jsonl",review_dir/"social_studies_chunks.jsonl"):
        Handler.review_chunks.extend(load_chunks(file))
    Handler.curriculum_index=None
    chroma_db=Path(settings.chroma_path)/"chroma.sqlite3"
    if chroma_db.exists():
        try:
            Handler.curriculum_index=ChromaCurriculumIndex(settings.chroma_path)
        except Exception as exc:
            import logging
            logging.getLogger(__name__).warning("Curriculum Chroma index unavailable (%s)",type(exc).__name__)
    server=HTTPServer((host,port),Handler)
    print(f"HODHOD local demo: http://{host}:{port}/")
    server.serve_forever()
