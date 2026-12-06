"""Tests des fichiers cassés du corpus.

Un fichier d'entrée peut être écrit à la main (Obsidian, éditeur de texte). Un en-tête YAML mal
formé le rend illisible pour le site. Vécu le 2026-11-29 : un titre contenant « : » sans
guillemets bloquait la page de TOUTES les entrées, saines comprises, et l'exécution du code.

La règle protégée ici : un fichier cassé ne pénalise que lui-même.
1. les autres entrées s'ouvrent et se modifient ;
2. le code s'exécute avec les briques et les produits lisibles ;
3. une suppression aboutit, sans toucher au fichier cassé ;
4. une brique importée par un fichier cassé reste protégée contre la suppression ;
5. ouvrir le fichier cassé lui-même reste une erreur, pour qu'on le répare.
"""
import pytest

from backend.corpus import EntryMeta
from backend.errors import BrickInUseError, StorageError

# L'en-tête fautif réellement rencontré : le second « : » n'est pas du YAML valide sans guillemets.
EN_TETE_CASSE = "---\ntype: formule\ntitre: Linear Transformation : Mean\n---\n"


def casser(site, entry_id, corps="Texte.\n", encodage="utf-8"):
    """Écrit à la main, comme le ferait Obsidian, une entrée dont l'en-tête est illisible."""
    chemin = site / "notes" / "corpus" / f"{entry_id}.md"
    chemin.write_bytes((EN_TETE_CASSE + corps).encode(encodage))
    return chemin


def creer(corpus, entry_id, type_="definition", texte="Texte.\n", code=None):
    """Raccourci : crée une entrée saine et enregistre son texte (et son code s'il y en a)."""
    corpus.create(entry_id, EntryMeta(type_, entry_id))
    corpus.save_text(entry_id, texte, code)


# Deux façons d'être illisible : YAML invalide, ou octets qui ne sont pas de l'UTF-8.
@pytest.fixture(params=["utf-8", "cp1252"], ids=["yaml-invalide", "pas-utf-8"])
def corpus_avec_fichier_casse(request, services, site):
    """Un corpus contenant une entrée saine et un fichier cassé."""
    creer(services.corpus, "event")
    casser(site, "casse", corps="Événement.\n", encodage=request.param)
    return services.corpus


def test_une_entree_saine_s_ouvre_par_l_api(corpus_avec_fichier_casse, api):
    # C'est la page qui répondait « Lecture ou écriture impossible sur le disque ».
    statut, _, reponse = api("GET", "/api/corpus/event")
    assert statut == 200
    assert reponse["data"]["id"] == "event"


def test_une_entree_saine_se_modifie(corpus_avec_fichier_casse):
    # Créer et enregistrer passent par les mêmes relectures de tout le corpus.
    creer(corpus_avec_fichier_casse, "autre", texte="Voir [[event]].\n")
    assert corpus_avec_fichier_casse.get("autre").cites == ("event",)


def test_le_code_s_execute_avec_les_briques_lisibles(corpus_avec_fichier_casse, services):
    creer(corpus_avec_fichier_casse, "double", "brique", code="def double(x):\n    return 2 * x\n")
    result = services.simulations.run("from briques.double import double\nprint(double(21))\n")
    assert result.ok is True
    assert result.stdout.strip() == "42"


def test_une_suppression_aboutit_et_laisse_le_fichier_casse_intact(services, site):
    creer(services.corpus, "event")
    creer(services.corpus, "autre", texte="Voir [[event]].\n")
    # Le fichier cassé cite aussi l'entrée supprimée : on ne le réécrit pas à l'aveugle.
    chemin = casser(site, "casse", corps="Voir [[event]].\n")
    avant = chemin.read_bytes()
    rewritten = services.corpus.delete("event")
    assert rewritten == ["corpus/autre"]
    assert not services.corpus.exists("event")
    assert chemin.read_bytes() == avant


def test_une_brique_importee_par_un_fichier_casse_reste_protegee(services, site):
    creer(services.corpus, "double", "brique", code="def double(x):\n    return 2 * x\n")
    # La simulation est illisible, mais son import est bien là : supprimer la brique la casserait.
    casser(site, "simulation-cassee", corps="## Code\n\n```python\nfrom briques.double import double\n```\n")
    with pytest.raises(BrickInUseError):
        services.corpus.delete("double")
    assert services.corpus.exists("double")


def test_le_fichier_casse_lui_meme_reste_une_erreur(corpus_avec_fichier_casse):
    # On ne le masque pas : ouvrir cette entrée signale le problème, avec son chemin.
    with pytest.raises(StorageError):
        corpus_avec_fichier_casse.get("casse")
