/* Datos ficticios: nombres, nacionalidades, clubes y ciudades inventadas */
G.NATS = {
  ARG: { n: 'Argentina', w: 46, pool: 'es' }, URU: { n: 'Uruguay', w: 7, pool: 'es' }, PAR: { n: 'Paraguay', w: 6, pool: 'es' },
  CHI: { n: 'Chile', w: 5, pool: 'es' }, COL: { n: 'Colombia', w: 6, pool: 'es' }, VEN: { n: 'Venezuela', w: 3, pool: 'es' },
  PER: { n: 'Perú', w: 3, pool: 'es' }, BOL: { n: 'Bolivia', w: 2, pool: 'es' }, ECU: { n: 'Ecuador', w: 3, pool: 'es' },
  BRA: { n: 'Brasil', w: 5, pool: 'br' }, ESP: { n: 'España', w: 3, pool: 'es' }, ITA: { n: 'Italia', w: 2, pool: 'it' },
  FRA: { n: 'Francia', w: 1, pool: 'fr' }, NGA: { n: 'Nigeria', w: 1, pool: 'af' }, GHA: { n: 'Ghana', w: 1, pool: 'af' },
  USA: { n: 'Estados Unidos', w: 1, pool: 'en' }
};
G.NAMES = {
  es: {
    f: ['Matías', 'Juan', 'Lucas', 'Nicolás', 'Santiago', 'Tomás', 'Franco', 'Facundo', 'Agustín', 'Joaquín', 'Lautaro', 'Gonzalo', 'Federico', 'Ezequiel', 'Diego', 'Martín', 'Pablo', 'Leandro', 'Rodrigo', 'Maximiliano', 'Bruno', 'Thiago', 'Valentín', 'Emiliano', 'Ramiro', 'Cristian', 'Iván', 'Kevin', 'Brian', 'Alan', 'Nahuel', 'Mauro', 'Julián', 'Gastón', 'Hernán', 'Sebastián', 'Alexis', 'Marcos', 'Ignacio', 'Lisandro', 'Benjamín', 'Mateo', 'Enzo', 'Germán', 'Darío', 'Fabricio', 'Axel', 'Tobías', 'Elías', 'Jonás'],
    l: ['González', 'Rodríguez', 'Gómez', 'Fernández', 'López', 'Díaz', 'Martínez', 'Pérez', 'Romero', 'Sosa', 'Álvarez', 'Torres', 'Ruiz', 'Ramírez', 'Flores', 'Acosta', 'Benítez', 'Medina', 'Herrera', 'Suárez', 'Aguirre', 'Giménez', 'Gutiérrez', 'Pereyra', 'Molina', 'Castro', 'Ortiz', 'Silva', 'Núñez', 'Luna', 'Juárez', 'Cabrera', 'Ríos', 'Morales', 'Godoy', 'Ledesma', 'Vera', 'Peralta', 'Ojeda', 'Correa', 'Villalba', 'Figueroa', 'Quiroga', 'Ponce', 'Barrios', 'Arias', 'Coronel', 'Maidana', 'Paz', 'Cáceres', 'Bustos', 'Zárate', 'Ferreyra', 'Vega', 'Rojas', 'Toledo', 'Mansilla', 'Domínguez', 'Carrizo', 'Moyano', 'Ibáñez', 'Ayala', 'Escobar', 'Salinas', 'Olmedo', 'Insaurralde', 'Lescano', 'Galarza', 'Ocampo', 'Montiel']
  },
  br: {
    f: ['João', 'Gabriel', 'Lucas', 'Pedro', 'Rafael', 'Thiago', 'Vinícius', 'Matheus', 'Gustavo', 'Felipe', 'Caio', 'Diego', 'Rodrigo', 'André', 'Igor', 'Wesley', 'Everton', 'Renan', 'Douglas', 'Luan'],
    l: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Costa', 'Almeida', 'Carvalho', 'Ribeiro', 'Araújo', 'Barbosa', 'Moura', 'Teixeira', 'Rocha', 'Nascimento', 'Freitas', 'Cardoso']
  },
  it: { f: ['Marco', 'Luca', 'Alessandro', 'Davide', 'Andrea', 'Matteo', 'Simone', 'Federico', 'Lorenzo', 'Riccardo'], l: ['Rossi', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'Mancini', 'Lombardi'] },
  fr: { f: ['Hugo', 'Louis', 'Théo', 'Antoine', 'Maxime', 'Yanis', 'Nathan', 'Clément', 'Baptiste', 'Romain'], l: ['Martin', 'Bernard', 'Dubois', 'Laurent', 'Moreau', 'Lefebvre', 'Girard', 'Roux', 'Fournier', 'Mercier'] },
  af: { f: ['Samuel', 'Emmanuel', 'Kwame', 'Chidi', 'Ifeanyi', 'Kofi', 'Yaw', 'Daniel', 'Victor', 'Joseph'], l: ['Okafor', 'Mensah', 'Adeyemi', 'Boateng', 'Owusu', 'Eze', 'Asante', 'Nwosu', 'Appiah', 'Okonkwo'] },
  en: { f: ['Tyler', 'Jordan', 'Chris', 'Ryan', 'Josh', 'Brandon', 'Kyle', 'Jake'], l: ['Miller', 'Davis', 'Wilson', 'Taylor', 'Clark', 'Walker', 'Hall', 'Young'] }
};

/* 32 clubes ficticios en ciudades inventadas: [nombre, abreviatura, color1, color2, ciudad] */
G.CLUBS = [
  ['Atlético Puerto Brisa', 'APB', '#c8102e', '#ffffff', 'Puerto Brisa'],
  ['Club Deportivo Valle Alto', 'DVA', '#003da5', '#ffd100', 'Valle Alto'],
  ['Unión San Telmar', 'UST', '#ffffff', '#1a1a1a', 'San Telmar'],
  ['Racing Monte Claro', 'RMC', '#74b4e8', '#ffffff', 'Monte Claro'],
  ['Sportivo Las Piedras Rojas', 'SPR', '#9b1b30', '#0b2d6b', 'Piedras Rojas'],
  ['Estudiantes de Villa Serena', 'EVS', '#e30613', '#ffffff', 'Villa Serena'],
  ['Defensores del Puerto Norte', 'DPN', '#006b3f', '#ffffff', 'Puerto Norte'],
  ['Club Ferroviario Central', 'FCC', '#f7a600', '#1b1b1b', 'Ciudad Central'],
  ['Independiente del Lago', 'IDL', '#d50032', '#d50032', 'Lago Grande'],
  ['Juventud Unida de Río Hondo', 'JRH', '#00843d', '#ffd200', 'Río Hondo'],
  ['Talleres de Barranca', 'TDB', '#002b7f', '#ffffff', 'Barranca'],
  ['Club Atlético Cerro Verde', 'ACV', '#2f8f3a', '#ffffff', 'Cerro Verde'],
  ['Gimnasia de San Albano', 'GSA', '#13294b', '#ffffff', 'San Albano'],
  ['Olimpo de Bahía Dorada', 'OBD', '#ffcc00', '#1a1a1a', 'Bahía Dorada'],
  ['Sarmiento de Llanura', 'SLL', '#00a650', '#ffffff', 'Llanura'],
  ['Deportivo Altiplano', 'DAL', '#6a1b9a', '#ffffff', 'Altiplano'],
  // segunda división
  ['Club Social Arroyo Seco', 'CAS', '#e85d04', '#1a1a1a', 'Arroyo Seco'],
  ['Atlético Los Molinos', 'ALM', '#1565c0', '#ffffff', 'Los Molinos'],
  ['Huracán de Punta Alta', 'HPA', '#ffffff', '#c8102e', 'Punta Alta'],
  ['Club Almagro Sur', 'CAL', '#0d47a1', '#1a1a1a', 'Almagro Sur'],
  ['Tigre de la Ribera', 'TRI', '#003399', '#e30613', 'La Ribera'],
  ['Deportivo Laguna Azul', 'DLA', '#00b4d8', '#ffffff', 'Laguna Azul'],
  ['Club Mitre de Cañada', 'MDC', '#fdd835', '#1a1a1a', 'Cañada'],
  ['Atlético Tres Cruces', 'ATC', '#b71c1c', '#ffffff', 'Tres Cruces'],
  ['Brown de Puerto Viejo', 'BPV', '#7b5e3b', '#ffffff', 'Puerto Viejo'],
  ['Club Comercio Unido', 'CCU', '#2e7d32', '#ffeb3b', 'Villa Comercio'],
  ['Argentino de la Meseta', 'ADM', '#4fc3f7', '#ffffff', 'La Meseta'],
  ['Defensa del Oeste', 'DDO', '#1b5e20', '#ffc107', 'Ciudad Oeste'],
  ['Club Atlético Pampa Honda', 'CPH', '#880e4f', '#ffffff', 'Pampa Honda'],
  ['Villa Dálmine del Sol', 'VDS', '#8d6e63', '#ffffff', 'Villa del Sol'],
  ['Club Estrella del Sur', 'CES', '#283593', '#ffeb3b', 'Estrella'],
  ['Sportivo Quebrada Fría', 'SQF', '#455a64', '#e53935', 'Quebrada Fría']
];
G.STADIUM_PREFIX = ['Estadio', 'Estadio Municipal', 'Coliseo', 'Estadio Ciudad de'];
G.INJURIES = [
  ['Contractura muscular', 3, 10], ['Esguince de tobillo', 7, 21], ['Distensión en el isquiotibial', 10, 28], ['Golpe en la rodilla', 2, 8],
  ['Desgarro en el gemelo', 14, 35], ['Pubalgia', 14, 42], ['Fractura de metatarsiano', 40, 75], ['Rotura de ligamentos cruzados', 150, 240],
  ['Lesión en el aductor', 7, 24], ['Molestias en la espalda', 2, 7], ['Fatiga muscular', 1, 4]
];
G.LEAGUES = [{ id: 0, n: 'Primera División', short: 'Primera' }, { id: 1, n: 'Primera Nacional', short: 'Nacional' }];
G.CUP_NAME = 'Copa Federal';
