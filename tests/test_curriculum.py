import pytest
from app.curriculum.chunking import chunk_pages
from app.curriculum.embeddings import TestHashEmbedder
from app.curriculum.models import CurriculumChunk
from app.curriculum.retrieval import ChromaCurriculumIndex, ChromaReviewIndex, CurriculumRetriever
from app.curriculum.ingestion import extract_pdf_pages, chunk_extracted_pages
from app.curriculum.ingestion import _lesson_objective, expand_lesson_manifest


BASE = dict(grade=4, subject="Mathematics", lesson="Fractions", concept="fraction_parts", learning_objective="Identify numerator and denominator",
            textbook_title="Synthetic fixture", textbook_edition="test-only", source_file="synthetic://fractions",
            review_status="synthetic")


def chunk(text, **kwargs):
    return CurriculumChunk(text=text, **(BASE | {"chunk_id": "fixture:1:0", "page_number": 1} | kwargs))


def test_chunking_preserves_page_and_requires_metadata():
    got = chunk_pages([{"page_number": 7, "text": "كسر بسيط " * 50}], BASE, max_chars=100)
    assert len(got) > 1
    assert all(c.page_number == 7 and c.review_status == "synthetic" for c in got)
    with pytest.raises(ValueError):
        chunk_pages([{"page_number": 1, "text": "text"}], {"grade": 4})


def test_retrieval_filters_before_ranking_and_returns_citation():
    items = [chunk("البسط يمثل الأجزاء المختارة والمقام يمثل الكل."),
             chunk("The Nile supports farming", subject="Social Studies", lesson="Nile")]
    result = CurriculumRetriever(items, TestHashEmbedder(), threshold=0.01).search(
        grade=4, subject="Mathematics", query="البسط fraction", top_k=5)
    assert result.status == "GROUNDED"
    assert len(result.results) == 1
    assert result.results[0]["page_number"] == 1
    assert result.results[0]["textbook_title"] == "Synthetic fixture"


def test_no_grounding_does_not_fill_with_unrelated_material():
    result = CurriculumRetriever([chunk("الدرس يتحدث عن البسط والمقام")], threshold=0.99).search(
        grade=4, subject="Mathematics", query="الطقس والكواكب")
    assert (result.status, result.results) == ("NO_GROUNDING", [])


def test_invalid_metadata_rejected():
    with pytest.raises(ValueError):
        chunk("text", review_status="official")


def test_serving_index_rejects_unreviewed_before_optional_dependency():
    unreviewed = chunk("text", review_status="unreviewed")
    index = object.__new__(ChromaCurriculumIndex)
    with pytest.raises(ValueError, match="educator-reviewed"):
        index.rebuild([unreviewed])


def test_chroma_rebuild_search_citations_filters_and_replacement(tmp_path):
    pytest.importorskip("chromadb")
    index = ChromaCurriculumIndex(str(tmp_path / "chroma"), embedder=TestHashEmbedder())
    reviewed = chunk("البسط يمثل الأجزاء المختارة والمقام يمثل الكل.",
                     chunk_id="reviewed-a", review_status="reviewed")
    index.rebuild([reviewed])
    result = index.search(grade=4, subject="Mathematics", lesson="Fractions",
                          concept="parts", query="البسط الكل", threshold=-1)
    assert result.status == "GROUNDED"
    assert result.results[0]["chunk_id"] == "reviewed-a"
    assert result.results[0]["page_number"] == 1
    assert index.search(grade=5, subject="Mathematics", query="البسط", threshold=-1).status == "NO_GROUNDING"

    replacement = chunk("المقام يبين الكل.", chunk_id="reviewed-b", review_status="reviewed")
    index.rebuild([replacement])
    result = index.search(grade=4, subject="Mathematics", query="الكل", threshold=-1)
    assert result.status == "GROUNDED" and result.results[0]["chunk_id"] == "reviewed-b"


def test_chroma_review_index_keeps_unreviewed_material_separate(tmp_path):
    pytest.importorskip("chromadb")
    index=ChromaReviewIndex(str(tmp_path/"review-only"),embedder=TestHashEmbedder())
    unreviewed=chunk("استقر المصريون على ضفاف نهر النيل.",subject="Social Studies",
                     lesson="كيف تبدو مدينتنا؟",lesson_id="city_appearance",topic_id="nile_river",
                     review_status="unreviewed")
    index.rebuild([unreviewed])
    found=index.search(grade=4,subject="Social Studies",topic_id="nile_river",query="نهر النيل ضفاف",threshold=.01)
    assert found.status=="GROUNDED" and found.results[0]["chunk_id"]==unreviewed.chunk_id
    assert found.results[0]["page_number"]==1
    with pytest.raises(ValueError,match="unreviewed"):
        index.rebuild([chunk("approved",review_status="reviewed")])


def test_pdf_extraction_preserves_page_numbers_and_reports_blank_pages(tmp_path):
    fitz = pytest.importorskip("pymupdf")
    path = tmp_path / "source.pdf"
    doc = fitz.open()
    first = doc.new_page()
    first.insert_text((72, 72), "Fractions lesson page")
    doc.new_page()
    doc.save(path)
    pages, errors = extract_pdf_pages(path)
    assert [page["page_number"] for page in pages] == [1, 2]
    assert "Fractions" in pages[0]["text"]
    assert pages[1]["text"] == ""
    assert errors == []


def test_lesson_manifest_expands_toc_ranges_and_extracts_source_objectives():
    pages = [
        {"page_number": 11, "text": "Learning Targets\nI can represent place value clearly.\nACCESS"},
        {"page_number": 12, "text": "lesson material"},
        {"page_number": 13, "text": "Learning Targets\nI can compare values.\nACCESS"},
    ]
    manifest = {
        "grade": 4, "subject": "Mathematics", "textbook_title": "Book",
        "textbook_edition": "not stated", "source_language": "English", "review_status": "unreviewed",
        "printed_page_offset": 8,
        "lessons": [["place", "Place Values", "place_value", 3],
                    ["compare", "Compare Values", "place_value", 5]],
    }
    expanded = expand_lesson_manifest(manifest, pages)
    assert expanded["lessons"][0]["page_ranges"] == [[11, 12]]
    assert expanded["lessons"][0]["learning_objective"] == "I can represent place value clearly."
    assert expanded["lessons"][1]["page_ranges"] == [[13, 13]]
    chunks,_=chunk_extracted_pages(pages,manifest,source_file="book.pdf")
    assert chunks[0].page_number==11 and chunks[0].printed_page_number==3


def test_arabic_lesson_objective_is_extracted_without_reversing_rtl():
    text = "في نهاية هذا الدرس، سأكون قادرًا على أن:\n. أشرح أهمية المياه العذبة.\n أهداف الدرس\nمحتوى"
    assert _lesson_objective(text, "ar") == "أشرح أهمية المياه العذبة"


def test_topic_id_filters_subject_and_returns_official_page_provenance():
    nile = chunk("استقر المصريون القدماء على ضفاف نهر النيل بسبب وفرة المياه العذبة.",
                 subject="Social Studies", lesson="كيف تبدو مدينتنا؟", lesson_id="city_appearance",
                 topic_id="nile_river", page_number=41)
    math = chunk("The place value chart groups whole numbers.", subject="Mathematics", lesson="Big Numbers",
                 lesson_id="big_numbers", topic_id="math_unit_1", page_number=11)
    retriever = CurriculumRetriever([nile, math], TestHashEmbedder(), threshold=.01)
    found = retriever.search(grade=4, subject="Social Studies", topic_id="nile_river",
                             query="ضفاف نهر النيل المياه العذبة")
    assert found.status == "GROUNDED"
    assert [r["chunk_id"] for r in found.results] == [nile.chunk_id]
    assert found.results[0]["metadata"]["lesson_id"] == "city_appearance"
    assert found.results[0]["page_number"] == 41


def test_unreviewed_curriculum_is_discoverable_but_not_in_serving_list():
    from app.curriculum.catalog import discover_lessons, serving_chunks
    item = chunk("Source text", subject="Social Studies", lesson="تضاريس أرضنا الجميلة",
                 lesson_id="landforms", topic_id="nile_river", review_status="unreviewed", page_number=85)
    lessons = discover_lessons([item])
    assert lessons[0]["lesson_id"] == "landforms"
    assert lessons[0]["pages"] == [85]
    assert lessons[0]["review_status"] == "unreviewed"
    assert serving_chunks([item]) == []


def test_nested_source_manifest_and_lesson_id_selection(tmp_path):
    from app.main import _select_manifest
    path=tmp_path/"sources.json"
    path.write_text('{"math":{"subject":"Mathematics","lessons":[["fractions","Fractions","fractions",1],["area","Area","area",2]]}}',encoding="utf-8")
    selected=_select_manifest(path,"math",["area"])
    assert selected["subject"]=="Mathematics"
    assert [row[0] for row in selected["lessons"]]==["area"]
    with pytest.raises(ValueError,match="Unknown lesson ID"):
        _select_manifest(path,"math",["unknown"])
