/* =====================================================================
   NOMBRES DEL JUEGO
   ---------------------------------------------------------------------
   Desde este archivo podés cambiar los nombres de los clubes, las ligas,
   las copas y los jugadores. Cambiás el texto entre comillas, guardás el archivo y al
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
   - colores: formato '#RRGGBB'. El primero es el color principal de la
     camiseta y el segundo el de las rayas, banda o detalles. En 'franjas'
     se puede poner un tercer color (ej. Chacarita: rojo, negro y blanco).
   - diseño: cómo se dibuja el escudo con esos colores:
       'liso'    = un solo color con borde del segundo
       'franjas' = bastones verticales
       'banda'   = banda diagonal (como River)
       'faja'    = franja horizontal en el pecho (como Boca)
       'mitades' = mitad y mitad
       'v'       = una V en el pecho (como Vélez)
   - estadio: si lo dejás vacío ('') el juego usa el que generó solo.
   ===================================================================== */

var NOMBRES = {

  /* ---------- Competiciones ---------- */
  competiciones: {
    primera:           'Liga Profesional De Futbol',   // nombre completo de la liga mayor
    primeraCorto:      'Primera',            // nombre corto (pestañas y tablas)
    nacional:          'Primera Nacional',   // segunda división
    nacionalCorto:     'Nacional',
    copa:              'Copa Argentina',       // copa nacional (eliminación directa)
    copaCorto:         'Copa',
    continental:       'Copa Libertadores', // copa internacional
    continentalCorto:  'Libertadores'
  },

  /* ---------- Clubes argentinos ----------
     Los jugadores siguen siendo inventados: solo cambian los clubes.
     Los primeros 16 arrancan en Primera y los otros 16 en Nacional
     (después cambian por ascensos y descensos). */
  clubes: [
    { nombre: 'River Plate',                   sigla: 'RIV', ciudad: 'Buenos Aires',           estadio: 'Estadio Monumental', diseño: 'banda', colores: ['#ffffff', '#e4002b'] },
    { nombre: 'Boca Juniors',                  sigla: 'BOC', ciudad: 'La Boca',                estadio: 'La Bombonera', diseño: 'faja', colores: ['#00337f', '#fcc917'] },
    { nombre: 'Racing Club',                   sigla: 'RAC', ciudad: 'Avellaneda',             estadio: 'El Cilindro', diseño: 'franjas', colores: ['#7ec8ee', '#ffffff'] },
    { nombre: 'Independiente',                 sigla: 'IND', ciudad: 'Avellaneda',             estadio: 'Libertadores de América', diseño: 'liso', colores: ['#e30613', '#ffffff'] },
    { nombre: 'San Lorenzo',                   sigla: 'SLO', ciudad: 'Boedo',                  estadio: 'Nuevo Gasómetro', diseño: 'franjas', colores: ['#1b2f7a', '#d0102e'] },
    { nombre: 'Estudiantes de La Plata',       sigla: 'EST', ciudad: 'La Plata',               estadio: 'Jorge Luis Hirschi', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Vélez Sarsfield',               sigla: 'VEL', ciudad: 'Liniers',                estadio: 'José Amalfitani', diseño: 'v', colores: ['#ffffff', '#0a3a8c'] },
    { nombre: 'Talleres de Córdoba',           sigla: 'TAL', ciudad: 'Córdoba',                estadio: 'Mario Alberto Kempes', diseño: 'franjas', colores: ['#0b2a5b', '#ffffff'] },
    { nombre: 'Rosario Central',               sigla: 'RCE', ciudad: 'Rosario',                estadio: 'Gigante de Arroyito', diseño: 'franjas', colores: ['#0047ab', '#ffd200'] },
    { nombre: 'Newell\'s Old Boys',            sigla: 'NOB', ciudad: 'Rosario',                estadio: 'Marcelo Bielsa', diseño: 'mitades', colores: ['#d0021b', '#111111'] },
    { nombre: 'Argentinos Juniors',            sigla: 'ARJ', ciudad: 'La Paternal',            estadio: 'Diego Armando Maradona', diseño: 'liso', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Lanús',                         sigla: 'LAN', ciudad: 'Lanús',                  estadio: 'La Fortaleza', diseño: 'liso', colores: ['#7a1f3d', '#ffffff'] },
    { nombre: 'Huracán',                       sigla: 'HUR', ciudad: 'Parque Patricios',       estadio: 'Tomás Adolfo Ducó', diseño: 'liso', colores: ['#ffffff', '#e30613'] },
    { nombre: 'Belgrano',                      sigla: 'BEL', ciudad: 'Córdoba',                estadio: 'Julio César Villagra', diseño: 'liso', colores: ['#6cc4ee', '#ffffff'] },
    { nombre: 'Defensa y Justicia',            sigla: 'DYJ', ciudad: 'Florencio Varela',       estadio: 'Norberto Tomaghello', diseño: 'liso', colores: ['#ffd400', '#0a8a3a'] },
    { nombre: 'Gimnasia y Esgrima La Plata',   sigla: 'GIM', ciudad: 'La Plata',               estadio: 'Juan Carmelo Zerillo', diseño: 'faja', colores: ['#ffffff', '#0b2a5b'] },
    // ---- arrancan en Nacional ----
    { nombre: 'Banfield',                      sigla: 'BAN', ciudad: 'Banfield',               estadio: 'Florencio Sola', diseño: 'franjas', colores: ['#007a3d', '#ffffff'] },
    { nombre: 'Tigre',                         sigla: 'TIG', ciudad: 'Victoria',               estadio: 'José Dellagiovanna', diseño: 'faja', colores: ['#0b2a6b', '#e30613'] },
    { nombre: 'Platense',                      sigla: 'PLA', ciudad: 'Vicente López',          estadio: 'Ciudad de Vicente López', diseño: 'faja', colores: ['#ffffff', '#5a3a22'] },
    { nombre: 'Unión de Santa Fe',             sigla: 'UNI', ciudad: 'Santa Fe',               estadio: '15 de Abril', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Godoy Cruz',                    sigla: 'GOD', ciudad: 'Mendoza',                estadio: 'Feliciano Gambarte', diseño: 'franjas', colores: ['#0047ab', '#ffffff'] },
    { nombre: 'Instituto',                     sigla: 'INS', ciudad: 'Córdoba',                estadio: 'Juan Domingo Perón', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Atlético Tucumán',              sigla: 'ATU', ciudad: 'San Miguel de Tucumán',  estadio: 'Monumental José Fierro', diseño: 'franjas', colores: ['#7ec8ee', '#ffffff'] },
    { nombre: 'Independiente Rivadavia',       sigla: 'IRI', ciudad: 'Mendoza',                estadio: 'Bautista Gargantini', diseño: 'liso', colores: ['#003da5', '#ffffff'] },
    { nombre: 'Barracas Central',              sigla: 'BAR', ciudad: 'Barracas',               estadio: 'Claudio Chiqui Tapia', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Sarmiento de Junín',            sigla: 'SAR', ciudad: 'Junín',                  estadio: 'Eva Perón', diseño: 'liso', colores: ['#00843d', '#ffffff'] },
    { nombre: 'Central Córdoba',               sigla: 'CCO', ciudad: 'Santiago del Estero',    estadio: 'Alfredo Terrera', diseño: 'franjas', colores: ['#111111', '#ffffff'] },
    { nombre: 'Aldosivi',                      sigla: 'ALD', ciudad: 'Mar del Plata',          estadio: 'José María Minella', diseño: 'franjas', colores: ['#00843d', '#ffd200'] },
    { nombre: 'Colón',                         sigla: 'COL', ciudad: 'Santa Fe',               estadio: 'Brigadier López', diseño: 'mitades', colores: ['#e30613', '#111111'] },
    { nombre: 'Quilmes',                       sigla: 'QUI', ciudad: 'Quilmes',                estadio: 'Centenario', diseño: 'liso', colores: ['#ffffff', '#0b2a6b'] },
    { nombre: 'Chacarita Juniors',             sigla: 'CHA', ciudad: 'San Martín',             estadio: 'Chacarita Juniors', diseño: 'franjas', colores: ['#e30613', '#111111', '#ffffff'] },
    { nombre: 'San Martín de Tucumán',         sigla: 'SMT', ciudad: 'San Miguel de Tucumán',  estadio: 'La Ciudadela', diseño: 'franjas', colores: ['#e30613', '#ffffff'] }
  ],

  /* ---------- Jugadores ----------
     Los jugadores del juego se generan solos. Acá podés ponerles el nombre
     que quieras, club por club.

     Cómo se usa: dentro de los corchetes del club escribí los nombres,
     separados por comas. Podés agregar la posición para que el nombre
     vaya a un jugador de ese puesto:
        'River Plate': [
          { nombre: 'Juan Pérez', pos: 'POR' },
          { nombre: 'Carlos Gómez', pos: 'DC' },
          'Pedro López'          // sin posición: va al mejor jugador libre
        ],
     Posiciones: POR, DFC, LD, LI, MCD, MC, MD, MI, MCO, ED, EI, DC.
     Si no hay nadie en ese puesto exacto, se usa la misma línea
     (arquero, defensa, mediocampo o ataque). Solo cambia el nombre:
     la calidad, la edad y el puesto del jugador siguen siendo los del juego.

     - El primer nombre de la lista va al mejor jugador de ese puesto,
       el segundo al siguiente, y así.
     - Una vez asignado, el nombre queda pegado a ESE jugador: si lo
       vendés o lo prestás se lleva el nombre. Si se retira, el nombre
       no pasa a otro.
     - Si después cambiás un nombre de la lista, cambia en el mismo jugador.
     - El nombre del club tiene que ser igual al de la lista de arriba
       (o su sigla). Si renombrás un club, cambialo también acá. */
  jugadores: {
    'River Plate': [],
    'Boca Juniors': [],
    'Racing Club': [],
    'Independiente': [],
    'San Lorenzo': [],
    'Estudiantes de La Plata': [],
    'Vélez Sarsfield': [],
    'Talleres de Córdoba': [],
    'Rosario Central': [],
    'Newell\'s Old Boys': [],
    'Argentinos Juniors': [],
    'Lanús': [],
    'Huracán': [],
    'Belgrano': [],
    'Defensa y Justicia': [],
    'Gimnasia y Esgrima La Plata': [],
    'Banfield': [],
    'Tigre': [],
    'Platense': [],
    'Unión de Santa Fe': [],
    'Godoy Cruz': [],
    'Instituto': [],
    'Atlético Tucumán': [],
    'Independiente Rivadavia': [],
    'Barracas Central': [],
    'Sarmiento de Junín': [],
    'Central Córdoba': [],
    'Aldosivi': [],
    'Colón': [],
    'Quilmes': [],
    'Chacarita Juniors': [],
    'San Martín de Tucumán': []
  },

  /* ---------- Renombrar un jugador puntual ----------
     Para cualquier jugador del juego (de cualquier club, libre o juvenil):
     a la izquierda el nombre que tiene ahora, a la derecha el nuevo.
        renombrar: {
          'Matías Fernández': 'Juan Román',
          'Nicolás Benítez': 'Diego Torres'
        }
     Se aplica cuando cargás el juego. */
  renombrar: {
  },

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
