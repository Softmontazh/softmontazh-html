from django import forms
from django.contrib import admin, messages
from django.core.files.uploadedfile import UploadedFile
from django.utils.html import format_html

from . import images
from .models import Certificate


class CertificateForm(forms.ModelForm):
    class Meta:
        model = Certificate
        fields = "__all__"

    def clean_source(self):
        f = self.cleaned_data.get("source")
        if isinstance(f, UploadedFile):  # загрузили новый файл
            if f.size > 25 * 1024 * 1024:
                raise forms.ValidationError("Файл больше 25 МБ — уменьшите или сохраните как JPG.")
            data = f.read()
            f.seek(0)
            try:
                img = images.open_any(data, f.name)
            except images.BadFile as e:
                raise forms.ValidationError(str(e))
            if min(img.size) < 400:
                raise forms.ValidationError(f"Картинка слишком маленькая ({img.width}×{img.height}) — на сайте будет мутно. Нужно хотя бы 1000 пикселей по длинной стороне.")
            self._new_data = (data, f.name)
        return f


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    form = CertificateForm
    list_display = ("preview", "title", "subtitle", "order", "visible", "valid_until", "status")
    list_display_links = ("preview", "title")
    list_editable = ("order", "visible")
    search_fields = ("title", "subtitle", "note")
    list_filter = ("visible",)
    actions = ("show", "hide")
    readonly_fields = ("big_preview",)
    fieldsets = (
        (None, {"fields": ("title", "subtitle", "source", "big_preview")}),
        ("Показ на сайте", {"fields": ("visible", "order", "issued", "valid_until", "hide_expired", "note")}),
    )

    @admin.display(description="")
    def preview(self, o):
        return format_html('<img src="{}" style="height:56px;border-radius:6px;border:1px solid #ddd">', o.thumb.url) if o.thumb else "—"

    @admin.display(description="Как на сайте")
    def big_preview(self, o):
        if not o.thumb:
            return "Появится после сохранения"
        return format_html('<a href="{}" target="_blank"><img src="{}" style="width:320px;border-radius:10px;border:1px solid #ddd"></a>', o.full.url, o.thumb.url)

    @admin.display(description="На сайте")
    def status(self, o):
        if o.on_site:
            return format_html('<span style="color:#1a7f37">✔ показывается</span>')
        if o.visible and o.expired:
            return format_html('<span style="color:#b4530a">срок истёк — скрыт</span>')
        return format_html('<span style="color:#888">скрыт</span>')

    def save_model(self, request, obj, form, change):
        new = getattr(form, "_new_data", None)
        if new:
            old = Certificate.objects.filter(pk=obj.pk).first() if obj.pk else None
            obj.build_images(*new)
            if old and old.source and old.source.name != obj.source.name:
                old.source.delete(save=False)
        super().save_model(request, obj, form, change)

    @admin.action(description="Показывать на сайте")
    def show(self, request, qs):
        n = qs.update(visible=True)
        messages.success(request, f"Показываются: {n}")

    @admin.action(description="Скрыть с сайта")
    def hide(self, request, qs):
        n = qs.update(visible=False)
        messages.success(request, f"Скрыто: {n}")
