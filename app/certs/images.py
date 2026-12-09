"""Картинки сертификатов: из JPG/PNG/WEBP/PDF делаем полноразмерный WEBP (для просмотра) и превью 640×452 (для сетки)."""
import io

from PIL import Image, ImageOps

FULL_MAX = 1600            # длинная сторона полноразмерной картинки, как у текущих
THUMB = (640, 452)         # как у текущих превью (A4 альбомный, 1:1.414)
THUMB_BG = (243, 244, 248)  # #F3F4F8 — фон карточки, если сертификат книжный
ALLOWED = ("jpg", "jpeg", "png", "webp", "pdf")


class BadFile(ValueError):
    pass


def open_any(data: bytes, name: str) -> Image.Image:
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in ALLOWED:
        raise BadFile("Загрузите JPG, PNG, WEBP или PDF.")
    if ext == "pdf" or data[:5] == b"%PDF-":
        try:
            import pypdfium2 as pdfium
        except ImportError as e:  # pragma: no cover
            raise BadFile("PDF на сервере не поддерживается — загрузите картинку (JPG/PNG).") from e
        try:
            pdf = pdfium.PdfDocument(data)
            page = pdf[0]
            w, h = page.get_size()
            scale = min(4.0, FULL_MAX / max(w, h) * 1.25)  # с запасом по резкости
            img = page.render(scale=scale).to_pil()
            pdf.close()
        except Exception as e:
            raise BadFile("Не удалось открыть PDF — возможно, он защищён паролем.") from e
    else:
        try:
            img = Image.open(io.BytesIO(data))
            img.load()
        except Exception as e:
            raise BadFile("Файл не похож на картинку.") from e
        img = ImageOps.exif_transpose(img)  # фото с телефона — правильно повернуть
    if img.mode not in ("RGB", "L"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        img = img.convert("RGBA")
        bg.paste(img, mask=img.split()[-1])
        img = bg
    return img.convert("RGB")


def render(img: Image.Image):
    """→ (full_webp_bytes, thumb_webp_bytes, (full_w, full_h))."""
    full = img.copy()
    full.thumbnail((FULL_MAX, FULL_MAX), Image.LANCZOS)
    tw, th = THUMB
    if abs(img.width / img.height - tw / th) < 0.06:   # альбомный A4 — заполнить целиком
        thumb = ImageOps.fit(img, THUMB, Image.LANCZOS)
    else:                                              # книжный или другой формат — вписать, поля фоном
        thumb = Image.new("RGB", THUMB, THUMB_BG)
        t = img.copy()
        t.thumbnail((tw - 24, th - 24), Image.LANCZOS)
        thumb.paste(t, ((tw - t.width) // 2, (th - t.height) // 2))
    out = []
    for im, q in ((full, 85), (thumb, 82)):
        b = io.BytesIO()
        im.save(b, "WEBP", quality=q, method=5)
        out.append(b.getvalue())
    return out[0], out[1], full.size
