export const products = [
  {
    id: 1,
    name: 'Vestido Jardim de Fita',
    category: 'Vestidos',
    price: 129.9,
    sizes: ['2', '4', '6', '8'],
    image:
      'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80',
    badge: 'Mais amado',
  },
  {
    id: 2,
    name: 'Conjunto Arco-Iris',
    category: 'Conjuntos',
    price: 114.9,
    sizes: ['1', '2', '4', '6'],
    image:
      'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80',
    badge: 'Pronta entrega',
  },
  {
    id: 3,
    name: 'Saia Tule Festa Doce',
    category: 'Saias',
    price: 89.9,
    sizes: ['2', '4', '6', '8', '10'],
    image:
      'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=900&q=80',
    badge: 'Delicado',
  },
  {
    id: 4,
    name: 'Blusa Borboletinhas',
    category: 'Blusas',
    price: 59.9,
    sizes: ['1', '2', '4', '6'],
    image:
      'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?auto=format&fit=crop&w=900&q=80',
    badge: 'Novidade',
  },
  {
    id: 5,
    name: 'Macaquinho Solzinho',
    category: 'Macaquinhos',
    price: 99.9,
    sizes: ['P', 'M', 'G', '1'],
    image:
      'https://images.unsplash.com/photo-1521722776011-39ec91e0c14b?auto=format&fit=crop&w=900&q=80',
    badge: 'Levinho',
  },
  {
    id: 6,
    name: 'Vestido Laco Azul',
    category: 'Vestidos',
    price: 139.9,
    sizes: ['4', '6', '8', '10'],
    image:
      'https://images.unsplash.com/photo-1542037104857-ffbb0b9155fb?auto=format&fit=crop&w=900&q=80',
    badge: 'Especial',
  },
];

export const categories = ['Todos', ...new Set(products.map((product) => product.category))];
export const sizes = ['Todos', ...new Set(products.flatMap((product) => product.sizes))];

export const defaultHero = {
  eyebrow: 'Colecao cheia de cor',
  title: 'Vestindo crianca como crianca',
  description:
    'Pecas infantis femininas leves, alegres e prontas para transformar a escolha do look em um momento simples e encantador.',
  buttonLabel: 'Ver catalogo',
  tag: 'Look do dia',
  imageUrl: '',
  featuredProductId: 1,
};

export const defaultSiteSettings = {
  logoUrl: '/assets/logo-horizontal.png',
  footerLogoUrl: '/assets/logo-monocromatica.png',
  instagramUrl: '',
  facebookUrl: '',
  tiktokUrl: '',
  whatsappUrl: 'https://wa.me/5527999109795',
  footerText: 'Catalogo delicado para escolher, montar o pedido e chamar no WhatsApp.',
};
