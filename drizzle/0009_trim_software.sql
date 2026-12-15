-- Dasturlar ro'yxatidan olib tashlanganlar (Final Cut Pro, Photoshop, Cinema 4D, Alight Motion) — mavjud profillardan ham olinadi
UPDATE "editor_profiles" SET "skills" = array_remove(array_remove(array_remove(array_remove("skills", 'Final Cut Pro'), 'Photoshop'), 'Cinema 4D'), 'Alight Motion') WHERE "skills" && ARRAY['Final Cut Pro', 'Photoshop', 'Cinema 4D', 'Alight Motion']::text[];
