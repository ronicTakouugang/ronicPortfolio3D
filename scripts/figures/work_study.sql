-- The job market's work-study count: Île-de-France ads, out of the 8,679 in the Job_Scrappers
-- warehouse (data/warehouse.db, table gold_offres), that mention work-study ("alternance") in their
-- title or description, and have "analyst" or "engineer" in the job title ("analyste" and
-- "ingénieur" included, the French forms). Result on the warehouse of 15 July 2026: 150.
--
-- usage, read-only: sqlite3 "file:<Job_Scrappers>/data/warehouse.db?mode=ro" < scripts/figures/work_study.sql
-- LOWER() in SQLite only folds ASCII letters, which is enough here: every pattern is lower case.

SELECT COUNT(*) AS work_study_ads
FROM gold_offres
WHERE region LIKE '%le-de-France%'
  AND (LOWER(COALESCE(titre, '')) LIKE '%alternance%'
       OR LOWER(COALESCE(description, '')) LIKE '%alternance%')
  AND (LOWER(titre) LIKE '%analyst%'
       OR LOWER(titre) LIKE '%engineer%'
       OR LOWER(titre) LIKE '%ingénieur%'
       OR LOWER(titre) LIKE '%ingenieur%');
