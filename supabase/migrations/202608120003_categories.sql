-- Catálogo inicial real de categorías (no contiene centros ni datos ficticios).
insert into public.categories(slug,name,icon,display_order) values
('agua','Agua','💧',1),('alimentos','Alimentos','🍚',2),('medicamentos','Medicamentos','💊',3),('ropa','Ropa','👕',4),('aseo','Elementos de aseo','🧴',5),('cobijas','Colchonetas / cobijas','🛏️',6),('bebes','Insumos para bebés','🍼',7),('mascotas','Insumos para mascotas','🐾',8),('voluntarios','Voluntarios','🤝',9),('transporte','Transporte','🚚',10),('herramientas','Herramientas','🛠️',11),('otros','Otros','📦',12)
on conflict(slug) do update set name=excluded.name,icon=excluded.icon,display_order=excluded.display_order,active=true;
