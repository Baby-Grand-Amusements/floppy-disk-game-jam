"""Build the static gallery and self-contained downloads using only Python 3."""
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
import sys
from zipfile import ZipFile, ZIP_DEFLATED

from fat12 import LIMIT, disk, readback

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "_site"
DOWNLOADS = SITE / "downloads"


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def stage(source):
    dest = SITE / source
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / source, dest)
    return dest


def build():
    if not __debug__:
        raise RuntimeError("The disk checks require Python assertions")
    if SITE.is_symlink():
        raise RuntimeError("Expected a local _site directory")
    if SITE.exists():
        if not (SITE / ".generated").is_file():
            raise RuntimeError("Refusing to replace an unrecognized _site directory")
        shutil.rmtree(SITE)
    SITE.mkdir()
    (SITE / ".generated").touch()
    DOWNLOADS.mkdir()
    for f in ["index.html", "style.css", "app.js", "LICENSE", "NOTICE.md"]:
        stage(f)
    for f in ["disk.svg", "portal.webp", "A.webp", "B.webp", "text.woff2",
              "pixel.woff2", "jersey.txt", "nunito.txt"]:
        stage(Path("assets") / f)
    games, reviews = load("lineup.json"), load("reviews.json")
    assert len(games) == 8 and {g["team"] for g in games} == set(reviews)
    records = ["Title\tBytes\tUnused byte budget\tSHA-256 of game"]
    for g in games:
        team = g["team"]
        assert team.isalpha() and team.isascii()
        folder = Path("games") / team
        for f in ["index.html", "cover.svg", "manual.html", "notes.txt"]:
            stage(folder / f)
        # The submitted game stays unchanged in git. Include the license in every download.
        entry = SITE / folder / "index.html"
        notice = ("\n<!--\nMIT applies to original code only. Artwork, character designs, music, "
                  "recordings, story and dialogue are excluded. See NOTICE.md.\n\n"
                  + (SITE / "LICENSE").read_text(encoding="utf-8") + "-->\n")
        game = entry.read_bytes() + notice.encode("utf-8")
        entry.write_bytes(game)
        image = disk(game, team)
        assert readback(image) == game, team
        (SITE / folder / "disk.img").write_bytes(image)
        g.update(reviews[team])
        assert len(g["score"]) == 8
        g["bytes"] = len(game)
        g["dev"] = (SITE / folder / "notes.txt").read_text(encoding="utf-8").strip()
        records.append("\t".join(map(str, (g["name"], len(game), LIMIT-len(game),
                                           sha256(game).hexdigest()))))
    (SITE / "DISKS.tsv").write_text("\n".join(records)+"\n", encoding="utf-8")
    data = {"games": games, "honors": load("honors.json"),
            "diaryEnd": (ROOT / "diary.txt").read_text(encoding="utf-8").strip()}
    with (SITE / "data.js").open("w", encoding="utf-8") as js:
        for name, val in data.items():
            safe = json.dumps(val, ensure_ascii=False).replace("<", "\\u003c")
            js.write(f"const {name} = {safe};\n")
    for args in [[], ["--compact"]]:
        subprocess.run([sys.executable, "portable.py", *args], cwd=ROOT, check=True)
    output = DOWNLOADS / "Floppy-Disk-Jam.zip"
    with ZipFile(output, "w", ZIP_DEFLATED, compresslevel=8) as z:
        z.write(DOWNLOADS / "The-Other-Side.html", "Floppy-Disk-Jam/index.html")
        z.write(ROOT / "OFFLINE.txt", "Floppy-Disk-Jam/README.txt")
        for f in ["DISKS.tsv", "LICENSE", "NOTICE.md", "assets/jersey.txt", "assets/nunito.txt"]:
            z.write(SITE / f, "Floppy-Disk-Jam/" + f)
        for path in sorted((SITE / "games").glob("*/*")):
            z.write(path, "Floppy-Disk-Jam/" + path.relative_to(SITE).as_posix())
        for path in sorted(DOWNLOADS.glob("The-Other-Side-8-in-1.*")):
            z.write(path, "Floppy-Disk-Jam/Bonus/" + path.name)
    with ZipFile(output) as z:
        assert z.testzip() is None
        assert len([n for n in z.namelist() if n.endswith(".img")]) == 9
    print("Verified eight game disks, the bonus disk and the complete ZIP.")


if __name__ == "__main__":
    build()
