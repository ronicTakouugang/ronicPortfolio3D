"""
Rebuild Toit & Trajet's "48 communes" from its bronze files, without Postgres: the dbt models
(silver dim_commune, fact_loyer_commune, fact_dpe, fact_trajet; gold loyer_commune,
repartition_etiquette_commune, commune_profil_type), the calc_budget() macro and the API query
(api/requetes_sql.py), ported to DuckDB as literally as possible.

Missing from the files: bronze.dpe_geocodage_complement (the batch BAN geocoding of DPEs the
ADEME left ungeocoded). Every DPE in the files already has a code_insee_ban and a score_ban, so
the COALESCE with the complement is a no-op here.

usage: python toit_rebuild.py <toit-et-trajet repo> <out.json>
"""
import json
import sys
from decimal import ROUND_HALF_UP, Decimal

import duckdb

repo, out_path = sys.argv[1], sys.argv[2]
B = f"{repo}/data/bronze"
SEEDS = f"{repo}/dbt/seeds"
con = duckdb.connect()

# --- seeds
for seed in ["dim_pole", "grille_salaire_alternant", "param_apl", "param_energie", "param_smic", "param_transport", "profils_types"]:
    con.sql(f"create table {seed} as select * from read_csv('{SEEDS}/{seed}.csv', header=true, all_varchar=true)")

# --- silver.dim_commune (latest snapshot of the geojson)
geo = json.load(open(f"{B}/communes/communes_idf_20261002T155543Z.geojson", encoding="utf-8"))
rows = [(f["properties"]["code"], f["properties"]["nom"], f["properties"]["code"][:2], f["properties"].get("population")) for f in geo["features"]]
con.sql("create table dim_commune (code_insee varchar, nom varchar, departement varchar, population bigint)")
con.executemany("insert into dim_commune values (?, ?, ?, ?)", rows)
con.sql("alter table dim_commune add column est_arrondissement boolean")
con.sql("update dim_commune set est_arrondissement = code_insee like '751%'")

# --- silver.fact_loyer_commune -> gold.loyer_commune
con.sql(f"""
create table loyer_commune as
with source as (
    select lpad(trim("INSEE_C"), 5, '0') as code_insee, type_bien,
           cast(replace(loypredm2, ',', '.') as double) as loyer_m2,
           cast(nbobs_com as int) as nb_obs, "TYPPRED" as niveau_estimation,
           cast(replace("R2_adj", ',', '.') as double) as r2_adj
    from read_csv('{B}/loyers/loyers_commune_20260821T093424Z.csv', all_varchar=true)
)
select c.code_insee, c.nom, c.departement, s.loyer_m2,
       (s.nb_obs < 30 or s.r2_adj < 0.5 or s.niveau_estimation = 'maille') as fiabilite_faible,
       round(cast(s.loyer_m2 * 25 as decimal(18, 6)), 0) as loyer_mensuel_studio_25m2,
       round(cast(s.loyer_m2 * 40 as decimal(18, 6)), 0) as loyer_mensuel_t2_40m2
from source s join dim_commune c on c.code_insee = s.code_insee
where s.type_bien = 'appartement'
""")

# --- silver.fact_dpe
src = f"read_parquet('{B}/dpe/departement=*/mois=*/*.parquet', hive_partitioning=true, union_by_name=true)"
con.sql(f"""
create table fact_dpe as
with source as (
    select numero_dpe,
           try_cast(nullif(cast(date_etablissement_dpe as varchar), '') as date) as date_etablissement,
           etiquette_dpe, type_energie_principale_chauffage,
           try_cast(nullif(cast(conso_5_usages_par_m2_ef as varchar), '') as double) as conso_m2_ef,
           coalesce(try_cast(nullif(cast(conso_chauffage_ef as varchar), '') as double), 0)
             + coalesce(try_cast(nullif(cast(conso_ecs_ef as varchar), '') as double), 0) as conso_chauffage_ecs_ef,
           try_cast(nullif(cast(surface_habitable_logement as varchar), '') as double) as surface_habitable,
           adresse_ban,
           nullif(cast(code_insee_ban as varchar), '') as code_insee,
           try_cast(nullif(cast(score_ban as varchar), '') as double) as score_geocodage
    from {src}
),
deduplique as (
    select *, row_number() over (partition by adresse_ban, surface_habitable order by date_etablissement desc nulls first) as rang_doublon
    from source
)
select d.numero_dpe, d.etiquette_dpe, d.surface_habitable, d.code_insee,
       (e.type_energie is not null) as energie_reconnue,
       d.conso_chauffage_ecs_ef * cast(e.prix_kwh as double) as cout_energie_annuel
from deduplique d
join dim_commune c on c.code_insee = d.code_insee
left join param_energie e on e.type_energie = d.type_energie_principale_chauffage
where d.rang_doublon = 1
  and d.surface_habitable between 9 and 500
  and d.conso_m2_ef > 0 and d.conso_m2_ef <= 1000
  and d.score_geocodage >= 0.5
""")

# --- gold.repartition_etiquette_commune (only the columns the API reads)
con.sql("""
create table repartition_etiquette_commune as
with dpe_tranche as (
    select code_insee,
           case when surface_habitable < 30 then 'T1 (< 30m2)'
                when surface_habitable < 60 then 'T2 (30-60m2)'
                when surface_habitable < 100 then 'T3 (60-100m2)'
                else 'T4 (> 100m2)' end as tranche_surface,
           etiquette_dpe, cout_energie_annuel
    from fact_dpe where energie_reconnue
)
select code_insee, tranche_surface, etiquette_dpe, count(*) as nb_dpe,
       round(cast(quantile_cont(cout_energie_annuel, 0.5) as decimal(18, 6)), 0) as cout_energie_median_annuel
from dpe_tranche
join dim_commune using (code_insee)
group by all
""")

# --- silver.fact_trajet -> gold.trajet_commune_pole
con.sql(f"""
create table trajet_commune_pole as
select t.from_id as code_insee, t.to_id as pole, t.travel_time as temps_min, (t.travel_time is null) as injoignable
from read_parquet('{B}/gtfs/matrice_complete_v3.parquet') t
join dim_commune c on c.code_insee = t.from_id
join dim_pole p on p.nom = t.to_id
""")

SMIC = Decimal(con.execute("select valeur from param_smic where parametre = 'smic_brut_mensuel'").fetchall()[0][0])
APL = {int(r[0]): [Decimal(x) for x in r[1:]] for r in con.execute(
    "select zone_apl, loyer_plafond_pp, forfait_charges, participation_minimale, taux_participation, seuil_ressources_mensuel from param_apl").fetchall()}
NAVIGO = Decimal(con.execute("select valeur from param_transport where parametre = 'navigo_mensuel'").fetchall()[0][0])
TAUX = Decimal(con.execute("select valeur from param_transport where parametre = 'taux_remboursement_employeur_min'").fetchall()[0][0])


def salaire(profil_id):
    pct = con.execute(f"""
        select g.pourcentage_smic from profils_types p join grille_salaire_alternant g
          on g.type_contrat = p.type_contrat and g.tranche_age = p.tranche_age
         and g.annee_contrat is not distinct from p.annee_contrat
         and g.qualification_bac_pro_ou_plus is not distinct from p.qualification_bac_pro_ou_plus
        where p.profil_id = '{profil_id}'""").fetchall()[0][0]
    return (Decimal(pct) / 100 * SMIC).quantize(Decimal(1), ROUND_HALF_UP)


def calc_budget(sal, loyer, zone, energie):
    plafond, forfait, part_min, taux, seuil = APL[zone]
    apl = max(Decimal(0), min(loyer, plafond) + forfait - (part_min + taux * max(Decimal(0), sal - seuil)))
    navigo = NAVIGO * (1 - TAUX)
    return apl, navigo, sal - loyer - energie + apl - navigo, loyer <= Decimal("0.33") * (sal + apl)


def scenario(profil_id, marche_entreprise, marche_ecole, etiquettes=("A", "B", "C", "D", "E", "F", "G"),
             pole_entreprise="La Defense", pole_ecole="Universite Paris 8", poids=(60, 40), tranche="T1 (< 30m2)"):
    sal = salaire(profil_id)
    labels = ", ".join(f"'{e}'" for e in etiquettes)
    lignes = con.execute(f"""
        with energie as (
            select code_insee,
                   sum(nb_dpe * cout_energie_median_annuel) / nullif(sum(nb_dpe), 0) / 12.0 as energie_mensuel,
                   sum(nb_dpe) as nb_dpe_disponible
            from repartition_etiquette_commune
            where tranche_surface = '{tranche}' and etiquette_dpe in ({labels})
            group by code_insee
        )
        select l.code_insee, l.nom, l.departement, l.loyer_mensuel_studio_25m2,
               coalesce(e.energie_mensuel, 0), coalesce(e.nb_dpe_disponible, 0) > 0,
               te.temps_min, coalesce(te.injoignable, true), tc.temps_min, coalesce(tc.injoignable, true), l.loyer_m2
        from loyer_commune l
        left join energie e on e.code_insee = l.code_insee
        left join trajet_commune_pole te on te.code_insee = l.code_insee and te.pole = '{pole_entreprise}'
        left join trajet_commune_pole tc on tc.code_insee = l.code_insee and tc.pole = '{pole_ecole}'
    """).fetchall()
    pe, pc = poids
    res = []
    for code, nom, dep, loyer, energie, energie_ok, t_e, inj_e, t_c, inj_c, loyer_m2 in lignes:
        zone = 1 if dep in ("75", "92", "93", "94") else 2
        apl, navigo, reste, tenable = calc_budget(sal, Decimal(loyer), zone, Decimal(str(energie)))
        if inj_e and inj_c:
            temps = None
        elif inj_e:
            temps = t_c + marche_ecole
        elif inj_c:
            temps = t_e + marche_entreprise
        else:
            temps = ((t_e + marche_entreprise) * pe + (t_c + marche_ecole) * pc) / (pe + pc)
        res.append({
            "code_insee": code, "nom": nom, "departement": dep, "loyer": int(loyer), "loyer_m2": round(loyer_m2, 2),
            "energie_mensuel": round(float(energie), 2), "energie_disponible": bool(energie_ok),
            "apl": float(apl), "part_navigo": float(navigo), "reste_a_vivre": round(float(reste), 2),
            "tenable": bool(tenable and energie_ok), "temps_pondere": None if temps is None else round(float(temps), 2),
            "temps_entreprise": t_e, "temps_ecole": t_c,
        })
    return sal, res


summary = {}
for profil_id, label in [(18, "contrat pro qualifie bac+ (28 ans)"), (7, "apprenti 1re annee (23 ans)")]:
    for m_ecole in (14, 15):
        sal, res = scenario(profil_id, 0, m_ecole)
        tenables = [r for r in res if r["tenable"]]
        both = [r for r in tenables if r["temps_pondere"] is not None and r["temps_pondere"] <= 60]
        strict = [r for r in tenables if r["temps_pondere"] is not None and r["temps_pondere"] < 60]
        to_p8 = [r["temps_ecole"] for r in tenables if r["temps_ecole"] is not None]
        print(f"profil {profil_id} ({label}), salaire {sal}, marche ecole {m_ecole}: {len(res)} communes, "
              f"{len(tenables)} tenables, {len(both)} tenables and <= 60 min ({len(strict)} if < 60), "
              f"min transit to Paris 8 among tenables {min(to_p8) if to_p8 else None}")
        summary[(profil_id, m_ecole)] = (sal, res)

print(con.sql("select count(*) as dpe_valides, count(distinct code_insee) as communes from fact_dpe"))
print(con.sql("select count(*) from (select code_insee from fact_dpe where energie_reconnue group by 1 having count(*) >= 30)"))

sal, res = summary[(18, 14)]
json.dump({"profil": "Contrat pro qualifie bac+ (28 ans)", "salaire_net": float(sal), "logement": "studio 25 m2",
           "etiquettes": "A-G", "poles": {"entreprise": ["La Defense", 60, 0], "ecole": ["Universite Paris 8", 40, 14]},
           "communes": res}, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("wrote", out_path)
