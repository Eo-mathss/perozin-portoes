"""Prepara as fotos novas da pasta fotos/ e refaz fotos/lista.js. Roda no GitHub Actions.

Foto nova = arquivo que ainda não está na lista. Ela é girada, reduzida, salva em JPG sem
dados de localização e renomeada, porque o celular costuma repetir nomes como "image.jpg".
A legenda é o nome original do arquivo.
"""
import json
import re
import subprocess
import unicodedata
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()  # fotos .heic do iPhone
PASTA = Path("fotos")
LISTA = PASTA / "lista.js"
TIPOS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
CABECALHO = "// Gerado sozinho pelo robô (.github/workflows/mural.yml). Não precisa mexer.\n"
# Mensagens que o GitHub põe sozinho não servem de legenda.
MSG_PADRAO = re.compile(r"^(add files via upload|(create|update|delete|rename|merge|revert)\b.*)$", re.I)
# Nomes que a câmera ou o WhatsApp inventam: IMG_2031, PXL_2026..., foto (3), WhatsApp Image 2026-...
NOME_CAMERA = re.compile(
    r"^(whatsapp (image|video).*|[0-9a-f ]{16,}|"
    r"(img|mvimg|fb img|image|imagem|dsc[nf]?|pxl|photo|foto|screenshot|captura de tela|inshot)?"
    r"[\d\s().,~]*(wa\d+|mp|portrait|edited|editada|hdr|cover|burst)?[\d\s().,~]*)$",
    re.I,
)


def ler_lista():
    texto = LISTA.read_text(encoding="utf-8")
    return json.loads(texto[texto.index("["): texto.rindex("]") + 1])


def commit_da_foto(foto):
    saida = subprocess.run(
        ["git", "--literal-pathspecs", "log", "-1", "--format=%cI%n%s", "--", str(foto)],
        capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout.strip().split("\n", 1)
    quando = datetime.fromisoformat(saida[0]).astimezone(ZoneInfo("America/Sao_Paulo"))
    return quando.isoformat(), (saida[1] if len(saida) > 1 else "").strip()


def legenda_da_foto(foto, mensagem):
    """O nome do arquivo é a legenda. Se for nome de câmera, vale a mensagem escrita no envio."""
    nome = unicodedata.normalize("NFC", foto.stem)
    nome = re.sub(r"[-_{}\s]+", " ", nome).strip()
    nome = re.sub(r"\s*\(\d+\)$", "", nome)  # "Controle novo (1)" é só cópia repetida
    if nome and not NOME_CAMERA.match(nome):
        return (nome[0].upper() + nome[1:])[:120]
    return "" if MSG_PADRAO.match(mensagem) else mensagem[:120]


def nome_livre(data, legenda):
    limpo = unicodedata.normalize("NFKD", legenda).encode("ascii", "ignore").decode().lower()
    limpo = re.sub(r"[^a-z0-9]+", "-", limpo).strip("-")[:40].strip("-") or "foto"
    n = 1
    while (PASTA / f"{data}-{limpo}-{n}.jpg").exists():
        n += 1
    return PASTA / f"{data}-{limpo}-{n}.jpg"


def main():
    lista = [f for f in ler_lista() if (PASTA / f["arquivo"]).exists()]
    conhecidas = {f["arquivo"] for f in lista}
    novas = sorted(p for p in PASTA.iterdir() if p.suffix.lower() in TIPOS and p.name not in conhecidas)
    for foto in novas:
        quando, mensagem = commit_da_foto(foto)
        data = quando[:10]
        legenda = legenda_da_foto(foto, mensagem)
        try:
            with Image.open(foto) as original:
                img = ImageOps.exif_transpose(original).convert("RGB")
        except Exception as erro:  # um arquivo estragado não pode travar as outras fotos
            print(f"::warning::Não consegui abrir {foto.name}: {erro}")
            continue
        img.thumbnail((1400, 1400))
        limpa = Image.new("RGB", img.size)
        limpa.paste(img)  # cópia só dos pixels: sem GPS nem outros dados da câmera
        destino = nome_livre(data, legenda)
        limpa.save(destino, "JPEG", quality=80, optimize=True, progressive=True)
        foto.unlink()
        lista.append({"arquivo": destino.name, "legenda": legenda, "data": data, "quando": quando,
                      "largura": limpa.width, "altura": limpa.height})
        print(f"{foto.name} -> {destino.name}")
    # A primeira da lista é a mais recente: é ela que aparece em "Novidades".
    lista.sort(key=lambda f: f["quando"], reverse=True)
    LISTA.write_text(CABECALHO + "window.FOTOS = " + json.dumps(lista, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")


main()
