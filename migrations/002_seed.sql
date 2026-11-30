-- Seed de produtos da Loja 3D
-- Preços em centavos (2990 = R$ 29,90)
-- Gerado com auxílio de IA (Claude) e revisado pelo autor

INSERT INTO products (name, description, price_cents, image_url, material, color, active) VALUES
  ('Vaso Geométrico Low Poly',
   'Vaso decorativo com faces geométricas, ideal para suculentas. 12 cm de altura.',
   4990, 'https://placehold.co/400x400?text=Vaso+Low+Poly', 'PLA', 'Branco', true),

  ('Suporte para Headset',
   'Suporte de mesa com base larga e gancho arredondado que não marca a espuma do fone.',
   5990, 'https://placehold.co/400x400?text=Suporte+Headset', 'PETG', 'Preto', true),

  ('Organizador de Cabos (kit com 6)',
   'Clipes adesivos para prender cabos na borda da mesa. Acompanha fita dupla face.',
   1990, 'https://placehold.co/400x400?text=Organizador+de+Cabos', 'PLA', 'Cinza', true),

  ('Miniatura de Dragão',
   'Miniatura detalhada para RPG de mesa ou coleção, impressa em resina de alta definição. Sem pintura.',
   8990, 'https://placehold.co/400x400?text=Miniatura+Dragao', 'Resina', 'Cinza', true),

  ('Luminária Lua',
   'Luminária em formato de lua com textura de crateras. 15 cm de diâmetro, base e LED inclusos.',
   12990, 'https://placehold.co/400x400?text=Luminaria+Lua', 'PLA', 'Branco', true),

  ('Suporte Articulado para Celular',
   'Suporte de mesa com ângulo ajustável, compatível com celulares de até 7 polegadas.',
   3490, 'https://placehold.co/400x400?text=Suporte+Celular', 'PETG', 'Azul', true),

  ('Busto Decorativo Clássico',
   'Busto inspirado em escultura grega, acabamento liso em resina. 18 cm de altura.',
   15990, 'https://placehold.co/400x400?text=Busto+Classico', 'Resina', 'Branco', true),

  ('Chaveiro Personalizado',
   'Chaveiro com nome gravado em relevo. Produto descontinuado.',
   1590, 'https://placehold.co/400x400?text=Chaveiro', 'PLA', 'Vermelho', false);


INSERT INTO users (name, email, password) VALUES
  ('João da Silva', 'joao_dasilva@teste.com', 'teste123');