-- Corrige valores que fueron interpretados como Windows-1252 durante la carga inicial.
update public.categories as category
set name=correct.name,icon=correct.icon
from (values
  ('agua','Agua','💧'),
  ('alimentos','Alimentos','🍚'),
  ('medicamentos','Medicamentos','💊'),
  ('ropa','Ropa','👕'),
  ('aseo','Elementos de aseo','🧴'),
  ('cobijas','Colchonetas / cobijas','🛏️'),
  ('bebes','Insumos para bebés','🍼'),
  ('mascotas','Insumos para mascotas','🐾'),
  ('voluntarios','Voluntarios','🤝'),
  ('transporte','Transporte','🚚'),
  ('herramientas','Herramientas','🛠️'),
  ('otros','Otros','📦')
) as correct(slug,name,icon)
where category.slug=correct.slug;
