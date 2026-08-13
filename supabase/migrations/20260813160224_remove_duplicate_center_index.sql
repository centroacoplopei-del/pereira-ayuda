-- El índice original centers_public_sort_idx ya cubre exactamente esta consulta.
drop index if exists public.centers_public_status_verified_idx;
