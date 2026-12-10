from app.main import run_demo
from app.web_demo import (home_page, result_page, subject_page, curriculum_review_page,
                          curriculum_topic_page)
from app.curriculum.models import CurriculumChunk


def test_home_is_arabic_and_labels_fixture():
    page=home_page()
    assert "اصطناعي" in page and "action=\"/start\"" in page
    assert "/subject/mathematics" in page and "/subject/social-studies" in page
    assert "/lesson/nile" in page and "/lesson/fractions" in page


def test_result_contains_verified_arabic_and_escapes_dynamic_text():
    result=run_demo("fractions","4/3",synthetic_fixtures=True)
    html=result_page(result)
    assert "محاولة جيدة" in html and "البسط" in html
    assert "synthetic://fractions" in html
    result["selected_action"]="<script>alert(1)</script>"
    assert "&lt;script&gt;" in result_page(result)


def test_subject_discovery_shows_actual_lesson_ids_and_review_status():
    chunks=[CurriculumChunk(chunk_id="s:41:0",grade=4,subject="Social Studies",lesson="كيف تبدو مدينتنا؟",
      lesson_id="city_appearance",topic_id="nile_river",concept="settlement",learning_objective="review this",
      textbook_title="مصر في قلب العالم",textbook_edition="term 1",source_language="Arabic",page_number=41,
      source_file="Social_studies_prim4_t1 .pdf",review_status="unreviewed",text="نص مستخرج")]
    page=subject_page("Social Studies",chunks)
    assert "كيف تبدو مدينتنا؟" in page and "صفحات PDF" in page and "بانتظار مراجعة" in page
    detail=curriculum_review_page(chunks,"city_appearance")
    assert "نص مستخرج" in detail and "غير متاح للطالب" in detail
    assert "المصدر موجود" in curriculum_topic_page("النيل",index=None,topic_id="nile_river",subject="Social Studies")
