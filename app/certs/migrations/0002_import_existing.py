"""Перенос 13 сертификатов, которые были прописаны в certificates.html вручную."""
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.db import migrations

EXISTING = [
    ("alexandr-khvan-rse-smb-product", "Ruijie", "Сертифицированный специалист Ruijie"),
    ("alexandr-khvan-cis-cctv-pop", "Видеонаблюдение для МСБ", "Решения видеонаблюдения для малого и среднего бизнеса"),
    ("alexandr-khvan-cis-office-pop", "Офисные IT-решения", "Офисные IT-решения для малого и среднего бизнеса"),
    ("alexandr-khvan-hcsp-networking", "Hikvision HCSP-Networking", "Сетевые технологии Hikvision"),
    ("alexandr-khvan-hcsp-led", "Hikvision HCSP-LED", "LED-экраны Hikvision"),
    ("alexandr-khvan-hcsa-maintenance", "Hikvision HCSA-Maintenance", "Послепродажное обслуживание Hikvision"),
    ("alexandr-khvan-hcsa-saas", "Hikvision HCSA-SaaS", "Программное обеспечение Hikvision"),
    ("alexandr-khvan-hcsp-cctv", "Hikvision HCSP-CCTV", "Видеонаблюдение Hikvision"),
    ("alexandr-khvan-hcsa-display", "Hikvision HCSA-Display", "Дисплеи Hikvision"),
    ("alexandr-khvan-hcsa-alarm", "Hikvision HCSA-Alarm", "Сигнализации Hikvision"),
    ("alexandr-khvan-cgsa-access-control", "Hikvision CGSA-Access Control", "Контроль доступа Hikvision"),
    ("alexandr-khvan-dhcp-fas", "Dahua DHCP-FAS", "Системы пожарной сигнализации Dahua Technology"),
    ("nurken-hakhipov-dhcp-vis", "Dahua DHCP-VIS", "Системы видеодомофонии Dahua Technology"),
]


def put(src, name):
    """Скопировать файл из assets/certificates в media/certs/legacy (повторно не пишем)."""
    path = f"certs/legacy/{name}"
    if not default_storage.exists(path):
        default_storage.save(path, ContentFile(src.read_bytes()))
    return path


def forward(apps, schema_editor):
    Certificate = apps.get_model("certs", "Certificate")
    if Certificate.objects.exists():
        return
    folder = settings.SITE_ROOT / "assets" / "certificates"
    from PIL import Image
    for i, (slug, title, sub) in enumerate(EXISTING):
        full, thumb = folder / f"{slug}.webp", folder / f"{slug}-thumb.webp"
        if not (full.exists() and thumb.exists()):
            continue
        w, h = Image.open(full).size
        f = put(full, f"{slug}.webp")
        Certificate.objects.create(title=title, subtitle=sub, source=f, full=f, thumb=put(thumb, f"{slug}-thumb.webp"),
                                   width=w, height=h, order=(i + 1) * 10, visible=True)


class Migration(migrations.Migration):
    dependencies = [("certs", "0001_initial")]
    operations = [migrations.RunPython(forward, migrations.RunPython.noop)]
