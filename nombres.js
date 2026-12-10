/* =====================================================================
   NOMBRES DEL JUEGO
   ---------------------------------------------------------------------
   Desde este archivo podés cambiar los nombres de los clubes, las ligas
   y las copas. Cambiás el texto entre comillas, guardás el archivo y al
   recargar el juego se ven los nombres nuevos, también en las partidas
   que ya tenías guardadas.

   Reglas para no romper nada:
   - Cambiá solo el texto que está entre comillas ' '.
   - No borres las comas, las llaves { } ni los corchetes [ ].
   - Si un nombre lleva apóstrofo (por ejemplo O'Higgins), escribilo
     con una barra antes: 'O\'Higgins'.
   - No cambies el ORDEN de los clubes ni agregues o quites clubes:
     cada línea corresponde siempre al mismo club del juego.
   - sigla: 3 letras, se usa en el escudo y en las tablas chicas.
   - colores: formato '#RRGGBB' (color principal y secundario del escudo).
   - estadio: si lo dejás vacío ('') el juego usa el que generó solo.
   ===================================================================== */

var NOMBRES = {

  /* ---------- Competiciones ---------- */
  competiciones: {
    primera:           'Primera División',   // nombre completo de la liga mayor
    primeraCorto:      'Primera',            // nombre corto (pestañas y tablas)
    nacional:          'Primera Nacional',   // segunda división
    nacionalCorto:     'Nacional',
    copa:              'Copa Federal',       // copa nacional (eliminación directa)
    copaCorto:         'Copa',
    continental:       'Copa Continental de Clubes', // copa internacional
    continentalCorto:  'Continental'
  },

  /* ---------- Clubes argentinos ----------
     Los jugadores siguen siendo inventados: solo cambian los clubes.
     Los primeros 16 arrancan en Primera y los otros 16 en Nacional
     (después cambian por ascensos y descensos). */
  clubes: [
    { nombre: 'River Plate',                   sigla: 'RIV', ciudad: 'Buenos Aires',           estadio: 'Estadio Monumental', colores: ['#ffffff', '#e4002b'] },
    { nombre: 'Boca Juniors',                  sigla: 'BOC', ciudad: 'La Boca',                estadio: 'La Bombonera', colores: ['#003a70', '#ffd100'] },
    { nombre: 'Racing Club',                   sigla: 'RAC', ciudad: 'Avellaneda',             estadio: 'El Cilindro', colores: ['#75aadb', '#ffffff'] },
    { nombre: 'Independiente',                 sigla: 'IND', ciudad: 'Avellaneda',             estadio: 'Libertadores de América', colores: ['#e30613', '#ffffff'] },
    { nombre: 'San Lorenzo',                   sigla: 'SLO', ciudad: 'Boedo',                  estadio: 'Nuevo Gasómetro', colores: ['#1f3a93', '#c8102e'] },
    { nombre: 'Estudiantes de La Plata',       sigla: 'EST', ciudad: 'La Plata',               estadio: 'Jorge Luis Hirschi', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Vélez Sarsfield',               sigla: 'VEL', ciudad: 'Liniers',                estadio: 'José Amalfitani', colores: ['#ffffff', '#0033a0'] },
    { nombre: 'Talleres de Córdoba',           sigla: 'TAL', ciudad: 'Córdoba',                estadio: 'Mario Alberto Kempes', colores: ['#002f6c', '#ffffff'] },
    { nombre: 'Rosario Central',               sigla: 'RCE', ciudad: 'Rosario',                estadio: 'Gigante de Arroyito', colores: ['#003da5', '#ffd100'] },
    { nombre: 'Newell\'s Old Boys',            sigla: 'NOB', ciudad: 'Rosario',                estadio: 'Marcelo Bielsa', colores: ['#c8102e', '#000000'] },
    { nombre: 'Argentinos Juniors',            sigla: 'ARJ', ciudad: 'La Paternal',            estadio: 'Diego Armando Maradona', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Lanús',                         sigla: 'LAN', ciudad: 'Lanús',                  estadio: 'La Fortaleza', colores: ['#7b1e3a', '#ffffff'] },
    { nombre: 'Huracán',                       sigla: 'HUR', ciudad: 'Parque Patricios',       estadio: 'Tomás Adolfo Ducó', colores: ['#ffffff', '#e30613'] },
    { nombre: 'Belgrano',                      sigla: 'BEL', ciudad: 'Córdoba',                estadio: 'Julio César Villagra', colores: ['#75c4ef', '#ffffff'] },
    { nombre: 'Defensa y Justicia',            sigla: 'DYJ', ciudad: 'Florencio Varela',       estadio: 'Norberto Tomaghello', colores: ['#ffd100', '#00843d'] },
    { nombre: 'Gimnasia y Esgrima La Plata',   sigla: 'GIM', ciudad: 'La Plata',               estadio: 'Juan Carmelo Zerillo', colores: ['#ffffff', '#002f6c'] },
    // ---- arrancan en Nacional ----
    { nombre: 'Banfield',                      sigla: 'BAN', ciudad: 'Banfield',               estadio: 'Florencio Sola', colores: ['#00843d', '#ffffff'] },
    { nombre: 'Tigre',                         sigla: 'TIG', ciudad: 'Victoria',               estadio: 'José Dellagiovanna', colores: ['#002f6c', '#e30613'] },
    { nombre: 'Platense',                      sigla: 'PLA', ciudad: 'Vicente López',          estadio: 'Ciudad de Vicente López', colores: ['#ffffff', '#5a3a22'] },
    { nombre: 'Unión de Santa Fe',             sigla: 'UNI', ciudad: 'Santa Fe',               estadio: '15 de Abril', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Godoy Cruz',                    sigla: 'GOD', ciudad: 'Mendoza',                estadio: 'Feliciano Gambarte', colores: ['#003da5', '#ffffff'] },
    { nombre: 'Instituto',                     sigla: 'INS', ciudad: 'Córdoba',                estadio: 'Juan Domingo Perón', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Atlético Tucumán',              sigla: 'ATU', ciudad: 'San Miguel de Tucumán',  estadio: 'Monumental José Fierro', colores: ['#75aadb', '#ffffff'] },
    { nombre: 'Independiente Rivadavia',       sigla: 'IRI', ciudad: 'Mendoza',                estadio: 'Bautista Gargantini', colores: ['#003da5', '#ffffff'] },
    { nombre: 'Barracas Central',              sigla: 'BAR', ciudad: 'Barracas',               estadio: 'Claudio Chiqui Tapia', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Sarmiento de Junín',            sigla: 'SAR', ciudad: 'Junín',                  estadio: 'Eva Perón', colores: ['#00843d', '#ffffff'] },
    { nombre: 'Central Córdoba',               sigla: 'CCO', ciudad: 'Santiago del Estero',    estadio: 'Alfredo Terrera', colores: ['#000000', '#e30613'] },
    { nombre: 'Aldosivi',                      sigla: 'ALD', ciudad: 'Mar del Plata',          estadio: 'José María Minella', colores: ['#00843d', '#ffd100'] },
    { nombre: 'Colón',                         sigla: 'COL', ciudad: 'Santa Fe',               estadio: 'Brigadier López', colores: ['#e30613', '#000000'] },
    { nombre: 'Quilmes',                       sigla: 'QUI', ciudad: 'Quilmes',                estadio: 'Centenario', colores: ['#ffffff', '#002f6c'] },
    { nombre: 'Chacarita Juniors',             sigla: 'CHA', ciudad: 'San Martín',             estadio: 'Chacarita Juniors', colores: ['#e30613', '#000000'] },
    { nombre: 'San Martín de Tucumán',         sigla: 'SMT', ciudad: 'San Miguel de Tucumán',  estadio: 'La Ciudadela', colores: ['#e30613', '#ffffff'] }
  ],

  /* ---------- Clubes extranjeros (Copa Continental) ----------
     El país no se cambia acá: define la nacionalidad de sus jugadores. */
  clubesExtranjeros: [
    { nombre: 'Esporte Clube Vale Dourado',     sigla: 'EVD', ciudad: 'Vale Dourado',    estadio: '', colores: ['#0b8a3e', '#ffd400'] }, // Brasil
    { nombre: 'Sociedade Atlética Porto Azul',  sigla: 'SPA', ciudad: 'Porto Azul',      estadio: '', colores: ['#0d3c91', '#ffffff'] }, // Brasil
    { nombre: 'Clube Regatas Serra Alta',       sigla: 'CRS', ciudad: 'Serra Alta',      estadio: '', colores: ['#111111', '#e10600'] }, // Brasil
    { nombre: 'Club Nacional de Bahía Celeste', sigla: 'NBC', ciudad: 'Bahía Celeste',   estadio: '', colores: ['#4fb3e8', '#ffffff'] }, // Uruguay
    { nombre: 'Wanderers del Cerro',            sigla: 'WDC', ciudad: 'El Cerro',        estadio: '', colores: ['#1b1b1b', '#ffffff'] }, // Uruguay
    { nombre: 'Club Deportivo Cordillera',      sigla: 'CDC', ciudad: 'Cordillera',      estadio: '', colores: ['#d0021b', '#1a2b6d'] }, // Chile
    { nombre: 'Universitario del Pacífico',     sigla: 'UDP', ciudad: 'Pacífico',        estadio: '', colores: ['#0a3d91', '#e30613'] }, // Chile
    { nombre: 'Atlético Cafetero',              sigla: 'ACF', ciudad: 'Valle Cafetero',  estadio: '', colores: ['#b0001e', '#ffffff'] }, // Colombia
    { nombre: 'Independiente Sabana Verde',     sigla: 'ISV', ciudad: 'Sabana Verde',    estadio: '', colores: ['#00843d', '#ffffff'] }, // Colombia
    { nombre: 'Club Guaraní del Este',          sigla: 'CGE', ciudad: 'Ciudad del Este', estadio: '', colores: ['#ffd000', '#111111'] }, // Paraguay
    { nombre: 'Sporting Inca',                  sigla: 'SPI', ciudad: 'Valle Sagrado',   estadio: '', colores: ['#ffffff', '#c8102e'] }, // Perú
    { nombre: 'Liga Deportiva Volcán',          sigla: 'LDV', ciudad: 'Volcán',          estadio: '', colores: ['#ffffff', '#0b2d6b'] }  // Ecuador
  ]
};
