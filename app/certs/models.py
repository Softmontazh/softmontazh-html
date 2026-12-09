import secrets

from django.core.files.base import ContentFile
from django.db import models
from django.db.models.signals import post_delete
from django.dispatch import receiver
from django.utils import timezone
from django.utils.text import slugify

from . import images


def _src_path(obj, filename):
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "bin"
    return f"certs/src/{secrets.token_hex(6)}.{ext}"


class CertificateQuerySet(models.QuerySet):
    def published(self):
        today = timezone.localdate()
        return self.filter(visible=True).exclude(full="").filter(
            models.Q(valid_until__isnull=True) | models.Q(valid_until__gte=today) | models.Q(hide_expired=False))


class Certificate(models.Model):
    title = models.CharField("Название", max_length=120, help_text="Крупно на карточке: «Hikvision HCSP-CCTV»")
    subtitle = models.CharField("Подпись", max_length=200, blank=True, help_text="Мелко под названием: «Видеонаблюдение Hikvision»")
    source = models.FileField("Файл сертификата", upload_to=_src_path,
                              help_text="JPG, PNG, WEBP или PDF (берётся первая страница). Превью и картинку для просмотра сайт сделает сам.")
    full = models.FileField("Картинка для просмотра", upload_to="certs/", blank=True, editable=False)
    thumb = models.FileField("Превью", upload_to="certs/", blank=True, editable=False)
    width = models.PositiveIntegerField(default=0, editable=False)
    height = models.PositiveIntegerField(default=0, editable=False)
    order = models.PositiveIntegerField("Порядок", default=100, help_text="Меньше — выше на странице")
    visible = models.BooleanField("Показывать", default=True)
    issued = models.DateField("Дата выдачи", null=True, blank=True)
    valid_until = models.DateField("Действует до", null=True, blank=True)
    hide_expired = models.BooleanField("Скрыть, когда истечёт", default=True,
                                       help_text="Если указан срок действия: после этой даты сертификат сам пропадёт со страницы")
    note = models.CharField("Заметка (видна только в админке)", max_length=200, blank=True)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    objects = CertificateQuerySet.as_manager()

    class Meta:
        verbose_name = "сертификат"
        verbose_name_plural = "сертификаты"
        ordering = ["order", "id"]

    def __str__(self):
        return self.title

    @property
    def expired(self):
        return bool(self.valid_until and self.valid_until < timezone.localdate())

    @property
    def on_site(self):
        return self.visible and bool(self.full) and not (self.expired and self.hide_expired)

    def build_images(self, data: bytes, name: str):
        """Сделать full/thumb из исходника. Бросает images.BadFile с понятным текстом."""
        img = images.open_any(data, name)
        full, thumb, (w, h) = images.render(img)
        base = (slugify(self.title, allow_unicode=False) or "cert")[:50] + "-" + secrets.token_hex(3)
        for f in (self.full, self.thumb):
            if f:
                f.delete(save=False)
        self.full.save(f"{base}.webp", ContentFile(full), save=False)
        self.thumb.save(f"{base}-thumb.webp", ContentFile(thumb), save=False)
        self.width, self.height = w, h


@receiver(post_delete, sender=Certificate)
def _drop_files(sender, instance, **kw):
    """Удалили сертификат (по одному или галочками) — убрать и его файлы."""
    for f in {instance.source.name, instance.full.name, instance.thumb.name} - {""}:
        instance.full.storage.delete(f)
