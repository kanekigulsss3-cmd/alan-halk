"""Create isolated beta files; never edits the production source or deploys."""
import argparse
import json
import pathlib
import shutil
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
PREVIEW_PREFIX = "preview-alan-halk-"
def replace_exact(path, old, new, n=None):
    text = path.read_text(encoding="utf-8")
    count = text.count(old)
    if not count or (n is not None and count != n):
        raise ValueError(f"{path.name}: expected {old!r}, found {count}")
    path.write_text(text.replace(old, new), encoding="utf-8")
def build(out):
    if out.exists():
        raise FileExistsError(f"Destination must be new: {out}")
    out.mkdir(parents=True)
    shutil.copytree(ROOT / "app", out / "app", ignore=shutil.ignore_patterns("ru-kb.json", "kb-ru.json", "private-import"))
    shutil.copy(ROOT / "review/BETA-CHECKLIST.md", out / "CHECKLIST.md")
    shutil.copy(ROOT / "review/international-gloss-review.tsv", out / "international-gloss-review.tsv")
    shutil.copy(ROOT / "tools/start-test.py", out / "start-test.py")
    app = out / "app"
    # Separate storage even if someone hosts this copy on the same origin.
    replace_exact(app / "app.js", "'alan-progress", "'alan-preview-progress", 4)
    # Disjoint prefix in both cache name and cleanup condition.
    replace_exact(app / "sw.js", "alan-halk-", PREVIEW_PREFIX, 2)
    manifest_path = app / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest.update(name="Алан халкъ 3.1 TEST", short_name="Алан TEST", id="./?preview=31")
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False), encoding="utf-8")
    replace_exact(app / "index.html", 'content="index, follow"', 'content="noindex, nofollow"', 1)
    replace_exact(app / "index.html", '<link rel="canonical" href="https://kanekigulsss3-cmd.github.io/alan-halk/app/">', '', 1)
    replace_exact(app / "index.html", '<title>', '<title>TEST — ', 1)
    # Visible label in all languages, independent of production UI.
    replace_exact(app / "index.html", '<div id="view"', '<div class="note" role="note">TEST 3.1 · Тестовая сборка / Deneme sürümü / Test build</div><div id="view"', 1)
    (out / "index.html").write_text("""<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Алан халкъ 3.1 TEST</title><style>body{background:#091522;color:#f5f2e9;font:18px system-ui;max-width:38rem;margin:10vh auto;padding:24px}a{color:#eac67a}h1{font-size:2rem}</style><h1>Алан халкъ 3.1 — TEST</h1><p>Только для закрытого тестирования. Тестовый прогресс хранится отдельно от официальной версии.</p><p><a href="app/">Открыть тестовое приложение / Uygulamayı aç / Open test app</a></p><p><a href="CHECKLIST.md">Чек-лист и инструкция</a></p><p><a href="https://kanekigulsss3-cmd.github.io/alan-halk/">Официальная версия</a></p></html>""", encoding="utf-8")
    # No sitemap, verification file, root deployment or production canonical in preview.
    (out / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
    assert (app / "content.js").read_bytes() == (ROOT / "app/content.js").read_bytes()
    assert (app / "locales-content.js").read_bytes() == (ROOT / "app/locales-content.js").read_bytes()

def main():
    p = argparse.ArgumentParser()
    p.add_argument("destination", type=pathlib.Path)
    p.add_argument("--zip", type=pathlib.Path)
    a = p.parse_args()
    build(a.destination.resolve())
    if a.zip:
        if a.zip.exists():
            raise FileExistsError(a.zip)
        with zipfile.ZipFile(a.zip, "x", compression=zipfile.ZIP_DEFLATED) as z:
            for src in sorted(a.destination.rglob("*")):
                if src.is_file():
                    z.write(src, pathlib.Path(a.destination.name) / src.relative_to(a.destination))
        with zipfile.ZipFile(a.zip) as z:
            assert z.testzip() is None
if __name__ == "__main__":
    main()
