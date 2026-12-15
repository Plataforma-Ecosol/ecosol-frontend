"""Massa dos testes E2E. Roda dentro do Django LOCAL (manage.py shell).

Pode rodar quantas vezes precisar: recria a massa e apaga o que as execuções
anteriores cadastraram (tudo que tem slug começando com "e2e-").
"""
from django.conf import settings

from rede.models import Categoria, Coletivo, Evento, Usuario

host = settings.DATABASES["default"].get("HOST")
if host not in ("db", "localhost", "127.0.0.1"):
    raise SystemExit(f"Banco {host!r} não é local. Nada foi alterado.")

# Limpeza do que os testes criaram antes.
for coletivo in Coletivo.objects.filter(slug__startswith="e2e-"):
    if coletivo.foto:
        coletivo.foto.delete(save=False)
    coletivo.delete()
Evento.objects.filter(slug__startswith="e2e-").delete()

# Conta de teste. A senha só existe no banco local do Docker.
usuario, _ = Usuario.objects.get_or_create(username="equipe-e2e")
usuario.is_staff = usuario.is_superuser = usuario.is_active = True
usuario.set_password("senha-local-e2e")
usuario.save()

alimentacao, _ = Categoria.objects.get_or_create(
    slug="teste-alimentacao", defaults={"nome": "Teste Alimentação"})
artesanato, _ = Categoria.objects.get_or_create(
    slug="teste-artesanato", defaults={"nome": "Teste Artesanato"})

for nome, slug, bairro, categoria in [
    ("Teste Pão da Terra", "e2e-pao-da-terra", "Teste Fonseca", alimentacao),
    ("Teste Sabores do Mar", "e2e-sabores-do-mar", "Teste Icaraí", alimentacao),
    ("Teste Fios do Fonseca", "e2e-fios-do-fonseca", "Teste Fonseca", artesanato),
]:
    Coletivo.objects.create(nome=nome, slug=slug, bairro=bairro).categorias.add(categoria)

print("Massa de teste pronta.")
