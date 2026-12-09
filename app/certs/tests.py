import io
import shutil
import tempfile
from datetime import timedelta

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.utils import timezone
from PIL import Image

from .models import Certificate

TMP = tempfile.mkdtemp()


def png(w=1400, h=990, color=(200, 30, 30)):
    b = io.BytesIO()
    Image.new("RGB", (w, h), color).save(b, "PNG")
    return b.getvalue()


def pdf():
    """Одна страница A4 альбомная — делаем PDF через Pillow."""
    b = io.BytesIO()
    Image.new("RGB", (1684, 1190), (30, 60, 200)).save(b, "PDF", resolution=144)
    return b.getvalue()


@override_settings(MEDIA_ROOT=TMP)
class CertsTest(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TMP, ignore_errors=True)

    def setUp(self):
        self.admin = User.objects.create_superuser("boss", "b@x.kz", "pass-1234")

    def test_existing_imported(self):
        self.assertEqual(Certificate.objects.count(), 13)  # перенесены из старой страницы
        r = self.client.get("/certificates.html", HTTP_HOST="localhost")
        self.assertEqual(r.status_code, 200)
        self.assertContains(r, "Hikvision HCSP-CCTV")
        self.assertContains(r, 'class="cert"', count=13)
        self.assertEqual(self.client.get("/certificates", HTTP_HOST="localhost").status_code, 200)

    def add(self, data, name, **extra):
        self.client.force_login(self.admin)
        post = {"title": "Тест сертификат", "subtitle": "Подпись", "order": 1, "visible": "on", "hide_expired": "on",
                "source": SimpleUploadedFile(name, data), **extra}
        return self.client.post("/admin/certs/certificate/add/", post, HTTP_HOST="localhost")

    def test_upload_png_and_hide(self):
        r = self.add(png(), "cert.png")
        self.assertEqual(r.status_code, 302, r.content[:3000])
        c = Certificate.objects.get(title="Тест сертификат")
        self.assertTrue(c.full.name.endswith(".webp") and c.thumb.name.endswith("-thumb.webp"))
        self.assertEqual(Image.open(c.thumb.path).size, (640, 452))
        self.assertEqual(max(Image.open(c.full.path).size), 1400)  # меньше 1600 — не увеличиваем
        page = self.client.get("/certificates.html", HTTP_HOST="localhost").content.decode()
        self.assertLess(page.index("<b>Тест сертификат"), page.index("<b>Ruijie"))  # порядок 1 — первым
        c.visible = False
        c.save()
        self.assertNotContains(self.client.get("/certificates.html", HTTP_HOST="localhost"), "Тест сертификат")
        paths = [c.full.path, c.thumb.path, c.source.path]
        c.delete()
        self.assertFalse(any(__import__("os").path.exists(p) for p in paths))

    def test_upload_pdf_and_portrait(self):
        self.assertEqual(self.add(pdf(), "scan.pdf").status_code, 302)
        c = Certificate.objects.get(title="Тест сертификат")
        self.assertEqual(Image.open(c.full.path).size[0], 1600)
        Certificate.objects.all().delete()
        self.assertEqual(self.add(png(990, 1400), "portrait.jpg").status_code, 302)  # книжный — вписан с полями
        t = Image.open(Certificate.objects.get().thumb.path)
        self.assertEqual(t.size, (640, 452))
        self.assertTrue(all(abs(a - b) < 6 for a, b in zip(t.convert("RGB").getpixel((5, 5)), (243, 244, 248))))  # поля — фон карточки

    def test_bad_files(self):
        r = self.add(b"not an image", "x.png")
        self.assertContains(r, "не похож на картинку")
        r = self.add(png(300, 200), "small.png")
        self.assertContains(r, "слишком маленькая")
        r = self.add(b"MZ...", "virus.exe")
        self.assertContains(r, "JPG, PNG, WEBP или PDF")
        self.assertFalse(Certificate.objects.filter(title="Тест сертификат").exists())

    def test_expired(self):
        today = timezone.localdate()
        c = Certificate.objects.first()
        c.valid_until = today - timedelta(days=1)
        c.save()
        self.assertNotIn(c, Certificate.objects.published())
        c.hide_expired = False
        c.save()
        self.assertIn(c, Certificate.objects.published())

    def test_manager_cannot_edit(self):
        from django.contrib.auth.models import Group
        m = User.objects.create_user("man", password="p-12345678", is_staff=True)
        g, _ = Group.objects.get_or_create(name="Менеджер")
        m.groups.add(g)
        self.client.force_login(m)
        self.assertEqual(self.client.get("/admin/certs/certificate/", HTTP_HOST="localhost").status_code, 403)
