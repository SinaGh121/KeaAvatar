"""Build the project notice from npm lockfiles and package-supplied legal texts."""

import base64
import hashlib
import json
import re
import tarfile
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(tempfile.gettempdir()) / "keaavatar-notices"
LEGAL = re.compile(
    r"^(licen[cs]es?|unlicen[cs]e|notice|copyrightnotice|copyright|ofl|copying|third[-_ ]?party(?:[-_ ]?(?:notice|libraries)\w*)?)(?:[.-].*)?$",
    re.IGNORECASE,
)


def locked():
    for directory in (ROOT, ROOT / "renderer"):
        lock = json.loads((directory / "package-lock.json").read_text(encoding="utf-8"))
        for path, meta in lock["packages"].items():
            if path:
                yield directory / path, path.split("node_modules/")[-1], meta


def package_files(entry):
    directory, name, meta = entry
    if directory.exists():
        manifest = json.loads((directory / "package.json").read_text(encoding="utf-8"))
        if (name, meta["version"]) != (manifest["name"], manifest["version"]):
            raise ValueError(f"Run npm ci to restore {name}")
        return directory
    if not meta.get("optional") or not meta["resolved"].startswith(
        "https://registry.npmjs.org/"
    ):
        raise ValueError(f"Missing package {name}")
    # Read only notice files from optional builds for other platforms. Never run them.
    algorithm, expected = meta["integrity"].split("-", 1)
    dest = CACHE / hashlib.sha256(expected.encode()).hexdigest()
    if (dest / ".complete").exists():
        return dest
    dest.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryFile() as tmp:
        digest = hashlib.new(algorithm)
        with urlopen(meta["resolved"], timeout=90) as response:
            while chunk := response.read(1024 * 512):
                digest.update(chunk)
                tmp.write(chunk)
        if base64.b64encode(digest.digest()).decode() != expected:
            raise ValueError(f"Integrity mismatch for {name}")
        tmp.seek(0)
        with tarfile.open(fileobj=tmp, mode="r:gz") as archive:
            for member in archive:
                if not member.isfile() or not re.fullmatch(
                    r"package/[\w.-]+", member.name
                ):
                    continue
                filename = member.name.split("/")[1]
                if LEGAL.match(filename) or filename.lower() == "readme.md":
                    (dest / filename).write_bytes(archive.extractfile(member).read())
    (dest / ".complete").touch()
    return dest


SPDX = "spdx/license-list-data/v3.26.0/text/"
SOURCES = {
    "@napi-rs/wasm-runtime": "napi-rs/napi-rs/5b344c367eeed81d1917f7c4d8e65b1adc16de12/LICENSE",
    "@resvg/resvg-wasm": "yisibl/resvg-js/v2.6.2/LICENSE",
    "@tybys/wasm-util": "toyobayashi/wasm-util/1186e65e485e1cc248a908eccd0fcfe868dc833a/LICENSE",
    "@types/json5": "DefinitelyTyped/DefinitelyTyped/a690570ae7a9786bed6cab227f50fecb0122f7d0/LICENSE",
    "language-subtag-registry": SPDX + "CC0-1.0.txt",
}
SHARED = {
    "@humanfs/types": "@humanfs/core",
    "@tailwindcss/oxide-wasm32-wasi": "@tailwindcss/oxide",
    "client-only": "react",
    "@unrs/resolver-binding-": "unrs-resolver",
    "@esbuild/": "esbuild",
}


def read(path):
    return path.read_text(encoding="utf-8-sig")


def download(source):
    with urlopen("https://raw.githubusercontent.com/" + source, timeout=30) as response:
        return response.read().decode("utf-8-sig")


def notices(directory, name, license_id, lgpl):
    for path in sorted(directory.rglob("*"), key=lambda f: f.as_posix()):
        relative = path.relative_to(directory)
        if "node_modules" in relative.parts or not path.is_file():
            continue
        if path.suffix.lower() in {".mjs", ".js", ".ts", ".map", ".json"}:
            continue
        if LEGAL.match(path.name) or path.name.lower().endswith(".license"):
            text = read(path)
            # Platform-specific Next.js bundles can share the same legal body.
            title = f"Third-party notices for {name}\n"
            if text.startswith(title):
                text = text.removeprefix(title)
            yield relative.as_posix(), text
    for prefix, sibling in SHARED.items():
        if name == prefix or (prefix.endswith(("/", "-")) and name.startswith(prefix)):
            root = (
                ROOT
                / ("renderer" if sibling == "esbuild" else "")
                / "node_modules"
                / sibling
            )
            yield sibling + " project license", read(next(root.glob("LICENSE*")))
    if name in SOURCES:
        path = SOURCES[name]
        yield "https://raw.githubusercontent.com/" + path, download(path)
    if name == "imurmurhash":
        yield (
            "README.md",
            read(directory / "README.md").split("License (MIT)")[-1].strip("-\n"),
        )
    if name in ("language-tags", "stable-hash", "natural-compare"):
        doc = read(directory / "README.md")
        attribution = next(
            line
            for line in doc.splitlines()
            if line.startswith(("Copyright (c)", "Created by Shu Ding"))
        )
        mit = download(SPDX + "MIT.txt").replace(
            "Copyright (c) <year> <copyright holders>", attribution.rstrip()
        )
        yield "README.md attribution and SPDX MIT terms", mit
    if name == "@resvg/resvg-wasm":
        yield "README.md", read(directory / "README.md").split("## License")[-1]
    if name == "@types/json5":
        yield "index.d.ts", read(directory / "index.d.ts").splitlines()[2]
    if name == "caniuse-lite":
        yield (
            "Dataset attribution",
            "Can I use data by Alexis Deveria and contributors (https://caniuse.com/).\nCompressed dataset by Ben Briggs (https://github.com/browserslist/caniuse-lite).",
        )
    if name.startswith("@img/sharp-") and "LGPL" in license_id:
        yield "README.md", read(directory / "README.md").split("## Licensing")[-1]
        yield "SPDX LGPL-3.0-or-later including GPLv3", lgpl
        if "AND MIT" in license_id:
            yield (
                "Emscripten license",
                download(
                    "emscripten-core/emscripten/3619a4ccc0caf429721179071c1f2c52c47e961c/LICENSE"
                ),
            )


def generate():
    lgpl = download(SPDX + "LGPL-3.0-or-later.txt")
    entries = list(locked())
    texts = {}
    packages = {}

    def add(source, text):
        text = "\n".join(line.rstrip() for line in text.strip("\n").splitlines()).strip(
            "\n"
        )
        if not text:
            raise ValueError(f"Empty notice: {source}")
        number, sources = texts.setdefault(text, (len(texts) + 1, set()))
        sources.add(source)
        return number

    for asset in ["avataaars-generator", "avataaars", "coolicons", "geist", "sora"]:
        add(asset, read(ROOT / "public/licenses" / (asset + ".txt")))
    with ThreadPoolExecutor(5) as pool:
        for (_, name, meta), folder in zip(entries, pool.map(package_files, entries)):
            key = name + "@" + meta["version"]
            if key in packages:
                continue
            license_id = meta["license"]
            refs = {
                add(key + " / " + source, content)
                for source, content in notices(folder, name, license_id, lgpl)
            }
            if not refs:
                raise ValueError(f"No notice found for {key}")
            packages[key] = (license_id, sorted(refs))

    lines = [
        "# KeaAvatar third-party notices",
        "",
        "KeaAvatar is independently maintained. The MIT license for KeaAvatar applies to its original code.",
        "Third-party code, artwork and fonts retain their own licenses and copyright notices.",
        "",
        "## Artwork, tools and fonts",
        "",
        "- Avataaars artwork by Pablo Stanley. https://avataaars.com/",
        "- Original generator by Fang-Pen Lin. https://github.com/fangpenlin/avataaars-generator",
        "- Avataaars library by Pablo Stanley and Fang-Pen Lin. https://github.com/fangpenlin/avataaars",
        "- Coolicons 5.5.0 Duotone Round face-wink by Kryston Schwarze. https://github.com/krystonschwarze/coolicons",
        "- Geist and Sora are bundled under the SIL Open Font License.",
        "- The React package uses the host React installation and adapts Avataaars 2.0.0.",
        "- PNG API rendering uses resvg-wasm. Source at https://github.com/yisibl/resvg-js/tree/v2.6.2",
        "",
        "## Dependency index",
        "",
        f"The two npm lockfiles together contain {len(entries)} entries covering {len(packages)} distinct package versions.",
        "The inventory includes development tools and optional platform binaries. An entry does not imply delivery to browsers.",
        "Numbers refer to the notice sections below. Identical texts are shared. Some packages use a project license,",
        "a README attribution with standard terms, or a separately supplied license identified below.",
        "",
        "| Package and version | Declared license | Notices |",
        "| --- | --- | --- |",
    ]
    for key, (license_id, refs) in sorted(packages.items()):
        lines.append(
            f"| `{key}` | {license_id} | "
            + ", ".join(f"[{i}](#notice-{i})" for i in refs)
            + " |"
        )
    for content, (i, sources) in texts.items():
        fence = "~" * max(4, 1 + max(map(len, re.findall(r"~+", content)), default=0))
        lines.extend(["", f"## Notice {i}", ""])
        lines.extend("- `" + source + "`" for source in sorted(sources))
        lines.extend(["", fence, content, fence])
    (ROOT / "THIRD_PARTY_NOTICES.md").write_text(
        "\n".join(lines) + "\n", encoding="utf-8", newline="\n"
    )
    print(
        len(entries),
        "entries,",
        len(packages),
        "versions,",
        len(texts),
        "unique notices",
    )


if __name__ == "__main__":
    generate()
