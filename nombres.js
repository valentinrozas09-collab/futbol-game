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
    continentalCorto:  'Libertadores',
    sudamericana:      'Copa Sudamericana', // segunda copa internacional
    sudamericanaCorto: 'Sudamericana'
  },

  /* ---------- Clubes argentinos ----------
     Los 30 de la Liga Profesional y los 36 de la Primera Nacional de la
     temporada 2026, y 8 clubes del Ascenso (Primera B Metropolitana y
     Federal A) que esperan su turno para subir. Los jugadores siguen
     siendo inventados: solo los clubes son reales.
     En qué división y zona arranca cada club lo define el juego (js/data.js);
     acá solo se cambian nombres, colores, diseño y estadio.
     Los colores y el diseño de algunos clubes del ascenso son aproximados:
     si conocés los correctos, cambialos acá. */
  clubes: [
    // ---- Liga Profesional (Primera División) 2026 ----
    { nombre: 'River Plate',                           sigla: 'RIV', ciudad: 'Buenos Aires',            estadio: 'Estadio Monumental', diseño: 'banda', colores: ['#ffffff', '#e4002b'] },
    { nombre: 'Boca Juniors',                          sigla: 'BOC', ciudad: 'La Boca',                 estadio: 'La Bombonera', diseño: 'faja', colores: ['#00337f', '#fcc917'] },
    { nombre: 'Racing Club',                           sigla: 'RAC', ciudad: 'Avellaneda',              estadio: 'El Cilindro', diseño: 'franjas', colores: ['#7ec8ee', '#ffffff'] },
    { nombre: 'Independiente',                         sigla: 'IND', ciudad: 'Avellaneda',              estadio: 'Libertadores de América', diseño: 'liso', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Estudiantes de La Plata',               sigla: 'EST', ciudad: 'La Plata',                estadio: 'Jorge Luis Hirschi', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Rosario Central',                       sigla: 'RCE', ciudad: 'Rosario',                 estadio: 'Gigante de Arroyito', diseño: 'franjas', colores: ['#0047ab', '#ffd200'] },
    { nombre: 'San Lorenzo',                           sigla: 'SLO', ciudad: 'Boedo',                   estadio: 'Nuevo Gasómetro', diseño: 'franjas', colores: ['#1b2f7a', '#d0102e'] },
    { nombre: 'Vélez Sarsfield',                       sigla: 'VEL', ciudad: 'Liniers',                 estadio: 'José Amalfitani', diseño: 'v', colores: ['#ffffff', '#0a3a8c'] },
    { nombre: 'Talleres de Córdoba',                   sigla: 'TAL', ciudad: 'Córdoba',                 estadio: 'Mario Alberto Kempes', diseño: 'franjas', colores: ['#0b2a5b', '#ffffff'] },
    { nombre: 'Argentinos Juniors',                    sigla: 'ARJ', ciudad: 'La Paternal',             estadio: 'Diego Armando Maradona', diseño: 'liso', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Lanús',                                 sigla: 'LAN', ciudad: 'Lanús',                   estadio: 'La Fortaleza', diseño: 'liso', colores: ['#7a1f3d', '#ffffff'] },
    { nombre: 'Belgrano',                              sigla: 'BEL', ciudad: 'Córdoba',                 estadio: 'Julio César Villagra', diseño: 'liso', colores: ['#6cc4ee', '#ffffff'] },
    { nombre: 'Huracán',                               sigla: 'HUR', ciudad: 'Parque Patricios',        estadio: 'Tomás Adolfo Ducó', diseño: 'liso', colores: ['#ffffff', '#e30613'] },
    { nombre: 'Newell\'s Old Boys',                    sigla: 'NOB', ciudad: 'Rosario',                 estadio: 'Marcelo Bielsa', diseño: 'mitades', colores: ['#d0021b', '#111111'] },
    { nombre: 'Defensa y Justicia',                    sigla: 'DYJ', ciudad: 'Florencio Varela',        estadio: 'Norberto Tomaghello', diseño: 'liso', colores: ['#ffd400', '#0a8a3a'] },
    { nombre: 'Gimnasia y Esgrima La Plata',           sigla: 'GIM', ciudad: 'La Plata',                estadio: 'Juan Carmelo Zerillo', diseño: 'faja', colores: ['#ffffff', '#0b2a5b'] },
    { nombre: 'Tigre',                                 sigla: 'TIG', ciudad: 'Victoria',                estadio: 'José Dellagiovanna', diseño: 'faja', colores: ['#0b2a6b', '#e30613'] },
    { nombre: 'Platense',                              sigla: 'PLA', ciudad: 'Vicente López',           estadio: 'Ciudad de Vicente López', diseño: 'faja', colores: ['#ffffff', '#5a3a22'] },
    { nombre: 'Unión de Santa Fe',                     sigla: 'UNI', ciudad: 'Santa Fe',                estadio: '15 de Abril', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Independiente Rivadavia',               sigla: 'IRI', ciudad: 'Mendoza',                 estadio: 'Bautista Gargantini', diseño: 'liso', colores: ['#003da5', '#ffffff'] },
    { nombre: 'Banfield',                              sigla: 'BAN', ciudad: 'Banfield',                estadio: 'Florencio Sola', diseño: 'franjas', colores: ['#007a3d', '#ffffff'] },
    { nombre: 'Instituto',                             sigla: 'INS', ciudad: 'Córdoba',                 estadio: 'Juan Domingo Perón', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Atlético Tucumán',                      sigla: 'ATU', ciudad: 'San Miguel de Tucumán',   estadio: 'Monumental José Fierro', diseño: 'franjas', colores: ['#7ec8ee', '#ffffff'] },
    { nombre: 'Barracas Central',                      sigla: 'BAR', ciudad: 'Barracas',                estadio: 'Claudio Chiqui Tapia', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Central Córdoba',                       sigla: 'CCO', ciudad: 'Santiago del Estero',     estadio: 'Alfredo Terrera', diseño: 'franjas', colores: ['#111111', '#ffffff'] },
    { nombre: 'Sarmiento de Junín',                    sigla: 'SAR', ciudad: 'Junín',                   estadio: 'Eva Perón', diseño: 'liso', colores: ['#00843d', '#ffffff'] },
    { nombre: 'Deportivo Riestra',                     sigla: 'RIE', ciudad: 'Bajo Flores',             estadio: '', diseño: 'liso', colores: ['#111111', '#ffffff'] },
    { nombre: 'Aldosivi',                              sigla: 'ALD', ciudad: 'Mar del Plata',           estadio: 'José María Minella', diseño: 'franjas', colores: ['#00843d', '#ffd200'] },
    { nombre: 'Gimnasia y Esgrima de Mendoza',         sigla: 'GMZ', ciudad: 'Mendoza',                 estadio: '', diseño: 'franjas', colores: ['#ffffff', '#111111'] },
    { nombre: 'Estudiantes de Río Cuarto',             sigla: 'ERC', ciudad: 'Río Cuarto',              estadio: '', diseño: 'liso', colores: ['#4fa3e0', '#ffffff'] },
    // ---- Primera Nacional 2026 ----
    { nombre: 'Colón',                                 sigla: 'COL', ciudad: 'Santa Fe',                estadio: 'Brigadier López', diseño: 'mitades', colores: ['#e30613', '#111111'] },
    { nombre: 'Godoy Cruz',                            sigla: 'GOD', ciudad: 'Mendoza',                 estadio: 'Feliciano Gambarte', diseño: 'franjas', colores: ['#0047ab', '#ffffff'] },
    { nombre: 'San Martín de Tucumán',                 sigla: 'SMT', ciudad: 'San Miguel de Tucumán',   estadio: 'La Ciudadela', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'San Martín de San Juan',                sigla: 'SMS', ciudad: 'San Juan',                estadio: '', diseño: 'franjas', colores: ['#00843d', '#111111'] },
    { nombre: 'Quilmes',                               sigla: 'QUI', ciudad: 'Quilmes',                 estadio: 'Centenario', diseño: 'liso', colores: ['#ffffff', '#0b2a6b'] },
    { nombre: 'Chacarita Juniors',                     sigla: 'CHA', ciudad: 'San Martín',              estadio: 'Chacarita Juniors', diseño: 'franjas', colores: ['#e30613', '#111111', '#ffffff'] },
    { nombre: 'Ferro Carril Oeste',                    sigla: 'FER', ciudad: 'Caballito',               estadio: '', diseño: 'liso', colores: ['#00843d', '#ffffff'] },
    { nombre: 'Atlanta',                               sigla: 'ATL', ciudad: 'Villa Crespo',            estadio: '', diseño: 'franjas', colores: ['#ffd200', '#0b2a8b'] },
    { nombre: 'Nueva Chicago',                         sigla: 'CHI', ciudad: 'Mataderos',               estadio: '', diseño: 'franjas', colores: ['#00843d', '#111111'] },
    { nombre: 'All Boys',                              sigla: 'ALL', ciudad: 'Floresta',                estadio: '', diseño: 'liso', colores: ['#ffffff', '#111111'] },
    { nombre: 'Patronato',                             sigla: 'PAT', ciudad: 'Paraná',                  estadio: '', diseño: 'franjas', colores: ['#e30613', '#111111'] },
    { nombre: 'Atlético de Rafaela',                   sigla: 'RAF', ciudad: 'Rafaela',                 estadio: '', diseño: 'franjas', colores: ['#6cc4ee', '#ffffff'] },
    { nombre: 'Almagro',                               sigla: 'ALM', ciudad: 'José Ingenieros',         estadio: '', diseño: 'franjas', colores: ['#0b2a6b', '#111111', '#ffffff'] },
    { nombre: 'Temperley',                             sigla: 'TEM', ciudad: 'Temperley',               estadio: '', diseño: 'liso', colores: ['#6cc4ee', '#ffffff'] },
    { nombre: 'Gimnasia y Esgrima de Jujuy',           sigla: 'GJU', ciudad: 'San Salvador de Jujuy',   estadio: '', diseño: 'faja', colores: ['#ffffff', '#0b2a6b'] },
    { nombre: 'Almirante Brown',                       sigla: 'ABR', ciudad: 'Isidro Casanova',         estadio: '', diseño: 'franjas', colores: ['#ffd200', '#111111'] },
    { nombre: 'Deportivo Morón',                       sigla: 'MOR', ciudad: 'Morón',                   estadio: '', diseño: 'liso', colores: ['#ffffff', '#e30613'] },
    { nombre: 'Deportivo Madryn',                      sigla: 'MAD', ciudad: 'Puerto Madryn',           estadio: '', diseño: 'franjas', colores: ['#111111', '#ffd200'] },
    { nombre: 'Gimnasia y Tiro',                       sigla: 'GYT', ciudad: 'Salta',                   estadio: '', diseño: 'liso', colores: ['#ffffff', '#6cc4ee'] },
    { nombre: 'Deportivo Maipú',                       sigla: 'MAI', ciudad: 'Maipú',                   estadio: '', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Chaco For Ever',                        sigla: 'CFE', ciudad: 'Resistencia',             estadio: '', diseño: 'franjas', colores: ['#111111', '#ffffff'] },
    { nombre: 'Estudiantes de Buenos Aires',           sigla: 'EBA', ciudad: 'Caseros',                 estadio: '', diseño: 'franjas', colores: ['#111111', '#ffffff'] },
    { nombre: 'Mitre de Santiago del Estero',          sigla: 'MIT', ciudad: 'Santiago del Estero',     estadio: '', diseño: 'franjas', colores: ['#ffd200', '#111111'] },
    { nombre: 'Agropecuario',                          sigla: 'AGR', ciudad: 'Carlos Casares',          estadio: '', diseño: 'liso', colores: ['#00843d', '#ffd200'] },
    { nombre: 'Tristán Suárez',                        sigla: 'TRI', ciudad: 'Tristán Suárez',          estadio: '', diseño: 'liso', colores: ['#ffd200', '#00843d'] },
    { nombre: 'Racing de Córdoba',                     sigla: 'RCO', ciudad: 'Córdoba',                 estadio: '', diseño: 'franjas', colores: ['#6cc4ee', '#ffffff'] },
    { nombre: 'Los Andes',                             sigla: 'AND', ciudad: 'Lomas de Zamora',         estadio: '', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Defensores de Belgrano',                sigla: 'DFB', ciudad: 'Núñez',                   estadio: '', diseño: 'franjas', colores: ['#e30613', '#111111'] },
    { nombre: 'San Telmo',                             sigla: 'STE', ciudad: 'Isla Maciel',             estadio: '', diseño: 'liso', colores: ['#6cc4ee', '#ffffff'] },
    { nombre: 'Güemes',                                sigla: 'GUE', ciudad: 'Santiago del Estero',     estadio: '', diseño: 'liso', colores: ['#0b2a8b', '#ffffff'] },
    { nombre: 'Central Norte',                         sigla: 'CNO', ciudad: 'Salta',                   estadio: '', diseño: 'franjas', colores: ['#111111', '#ffffff'] },
    { nombre: 'Ciudad de Bolívar',                     sigla: 'BOL', ciudad: 'Bolívar',                 estadio: '', diseño: 'liso', colores: ['#0b2a8b', '#ffffff'] },
    { nombre: 'Colegiales',                            sigla: 'CLG', ciudad: 'Munro',                   estadio: '', diseño: 'franjas', colores: ['#0b2a8b', '#e30613', '#ffd200'] },
    { nombre: 'Ferrocarril Midland',                   sigla: 'MID', ciudad: 'Libertad',                estadio: '', diseño: 'liso', colores: ['#ffffff', '#111111'] },
    { nombre: 'San Miguel',                            sigla: 'SMI', ciudad: 'Los Polvorines',          estadio: '', diseño: 'liso', colores: ['#00843d', '#ffffff'] },
    { nombre: 'Acassuso',                              sigla: 'ACA', ciudad: 'Boulogne',                estadio: '', diseño: 'liso', colores: ['#0b2a8b', '#ffffff'] },
    // ---- Ascenso (Primera B Metropolitana y Federal A): su torneo no se simula ----
    { nombre: 'Arsenal de Sarandí',                    sigla: 'ARS', ciudad: 'Sarandí',                 estadio: '', diseño: 'banda', colores: ['#6cc4ee', '#e30613'] },
    { nombre: 'Villa Dálmine',                         sigla: 'VDA', ciudad: 'Campana',                 estadio: '', diseño: 'franjas', colores: ['#5b2a86', '#ffffff'] },
    { nombre: 'Talleres de Remedios de Escalada',      sigla: 'TRE', ciudad: 'Remedios de Escalada',    estadio: '', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Excursionistas',                        sigla: 'EXC', ciudad: 'Belgrano',                estadio: '', diseño: 'franjas', colores: ['#00843d', '#ffffff'] },
    { nombre: 'San Martín de Formosa',                 sigla: 'SMF', ciudad: 'Formosa',                 estadio: '', diseño: 'franjas', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Sarmiento de Resistencia',              sigla: 'SRE', ciudad: 'Resistencia',             estadio: '', diseño: 'liso', colores: ['#00843d', '#ffffff'] },
    { nombre: 'Juventud Antoniana',                    sigla: 'JUV', ciudad: 'Salta',                   estadio: '', diseño: 'franjas', colores: ['#0b2a8b', '#ffffff'] },
    { nombre: 'Boca Unidos',                           sigla: 'BUN', ciudad: 'Corrientes',              estadio: '', diseño: 'faja', colores: ['#e30613', '#ffd200'] }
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
    'Estudiantes de La Plata': [],
    'Rosario Central': [],
    'San Lorenzo': [],
    'Vélez Sarsfield': [],
    'Talleres de Córdoba': [],
    'Argentinos Juniors': [],
    'Lanús': [],
    'Belgrano': [],
    'Huracán': [],
    'Newell\'s Old Boys': [],
    'Defensa y Justicia': [],
    'Gimnasia y Esgrima La Plata': [],
    'Tigre': [],
    'Platense': [],
    'Unión de Santa Fe': [],
    'Independiente Rivadavia': [],
    'Banfield': [],
    'Instituto': [],
    'Atlético Tucumán': [],
    'Barracas Central': [],
    'Central Córdoba': [],
    'Sarmiento de Junín': [],
    'Deportivo Riestra': [],
    'Aldosivi': [],
    'Gimnasia y Esgrima de Mendoza': [],
    'Estudiantes de Río Cuarto': [],
    'Colón': [],
    'Godoy Cruz': [],
    'San Martín de Tucumán': [],
    'San Martín de San Juan': [],
    'Quilmes': [],
    'Chacarita Juniors': [],
    'Ferro Carril Oeste': [],
    'Atlanta': [],
    'Nueva Chicago': [],
    'All Boys': [],
    'Patronato': [],
    'Atlético de Rafaela': [],
    'Almagro': [],
    'Temperley': [],
    'Gimnasia y Esgrima de Jujuy': [],
    'Almirante Brown': [],
    'Deportivo Morón': [],
    'Deportivo Madryn': [],
    'Gimnasia y Tiro': [],
    'Deportivo Maipú': [],
    'Chaco For Ever': [],
    'Estudiantes de Buenos Aires': [],
    'Mitre de Santiago del Estero': [],
    'Agropecuario': [],
    'Tristán Suárez': [],
    'Racing de Córdoba': [],
    'Los Andes': [],
    'Defensores de Belgrano': [],
    'San Telmo': [],
    'Güemes': [],
    'Central Norte': [],
    'Ciudad de Bolívar': [],
    'Colegiales': [],
    'Ferrocarril Midland': [],
    'San Miguel': [],
    'Acassuso': [],
    'Arsenal de Sarandí': [],
    'Villa Dálmine': [],
    'Talleres de Remedios de Escalada': [],
    'Excursionistas': [],
    'San Martín de Formosa': [],
    'Sarmiento de Resistencia': [],
    'Juventud Antoniana': [],
    'Boca Unidos': []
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

  /* ---------- Clubes extranjeros (Copa Libertadores y Copa Sudamericana) ----------
     Son clubes inventados de Brasil, Uruguay, Chile, Colombia, Paraguay, Perú, Ecuador, Bolivia y Venezuela.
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
    { nombre: 'Liga Deportiva Volcán',          sigla: 'LDV', ciudad: 'Volcán',          estadio: '', colores: ['#ffffff', '#0b2d6b'] }, // Ecuador
    { nombre: 'Associação Desportiva Monte Verde', sigla: 'ADM', ciudad: 'Monte Verde',       estadio: '', colores: ['#006b3f', '#ffffff'] }, // Brasil
    { nombre: 'Esporte Clube Praia Alegre',        sigla: 'EPA', ciudad: 'Praia Alegre',      estadio: '', colores: ['#e4002b', '#111111'] }, // Brasil
    { nombre: 'Clube Atlético Pedra Branca',       sigla: 'CPB', ciudad: 'Pedra Branca',      estadio: '', colores: ['#111111', '#ffffff'] }, // Brasil
    { nombre: 'Associação Atlética Lagoa Funda',   sigla: 'ALF', ciudad: 'Lagoa Funda',       estadio: '', colores: ['#1d3f8f', '#ffd400'] }, // Brasil
    { nombre: 'Esporte Clube Bandeirantes do Sul', sigla: 'EBS', ciudad: 'Campos do Sul',     estadio: '', colores: ['#7a0019', '#ffffff'] }, // Brasil
    { nombre: 'Sociedade Esportiva Ouro Verde',    sigla: 'SEO', ciudad: 'Ouro Verde',        estadio: '', colores: ['#00843d', '#ffd400'] }, // Brasil
    { nombre: 'Clube Náutico Baía Clara',          sigla: 'CNB', ciudad: 'Baía Clara',        estadio: '', colores: ['#d2001f', '#ffffff'] }, // Brasil
    { nombre: 'Atlético Cerrado Futebol Clube',    sigla: 'ACE', ciudad: 'Cerrado',           estadio: '', colores: ['#e35205', '#111111'] }, // Brasil
    { nombre: 'Esporte Clube Vila Serena',         sigla: 'EVS', ciudad: 'Vila Serena',       estadio: '', colores: ['#5b2a86', '#ffffff'] }, // Brasil
    { nombre: 'União Ribeirinha',                  sigla: 'URB', ciudad: 'Ribeira Alta',      estadio: '', colores: ['#0077c8', '#ffffff'] }, // Brasil
    { nombre: 'Club Atlético Rambla Oeste',        sigla: 'RAO', ciudad: 'Rambla Oeste',      estadio: '', colores: ['#111111', '#ffd100'] }, // Uruguay
    { nombre: 'Defensores del Prado',              sigla: 'DDP', ciudad: 'El Prado',          estadio: '', colores: ['#6a1b9a', '#ffffff'] }, // Uruguay
    { nombre: 'Racing del Puerto Viejo',           sigla: 'RPV', ciudad: 'Puerto Viejo',      estadio: '', colores: ['#00843d', '#ffffff'] }, // Uruguay
    { nombre: 'Club Deportes Valle del Sol',       sigla: 'DVS', ciudad: 'Valle del Sol',     estadio: '', colores: ['#ffffff', '#003da5'] }, // Chile
    { nombre: 'Unión Austral',                     sigla: 'UAU', ciudad: 'Puerto Austral',    estadio: '', colores: ['#e4002b', '#ffffff'] }, // Chile
    { nombre: 'Deportes Mineros del Norte',        sigla: 'DMN', ciudad: 'Minas del Norte',   estadio: '', colores: ['#f39200', '#111111'] }, // Chile
    { nombre: 'Deportivo Montaña Azul',            sigla: 'DMA', ciudad: 'Montaña Azul',      estadio: '', colores: ['#003da5', '#ffffff'] }, // Colombia
    { nombre: 'Once Llaneros',                     sigla: 'OLL', ciudad: 'Los Llanos',        estadio: '', colores: ['#ffd100', '#d2001f'] }, // Colombia
    { nombre: 'Atlético Caribeño',                 sigla: 'ACB', ciudad: 'Costa Caribe',      estadio: '', colores: ['#111111', '#e4002b'] }, // Colombia
    { nombre: 'Real Cumbres',                      sigla: 'RCU', ciudad: 'Cumbres',           estadio: '', colores: ['#5b2a86', '#ffd100'] }, // Colombia
    { nombre: 'Deportivo Chaco Boreal',            sigla: 'DCB', ciudad: 'Chaco Boreal',      estadio: '', colores: ['#111111', '#ffffff'] }, // Paraguay
    { nombre: 'Club Atlético Mbaracayú',           sigla: 'CAM', ciudad: 'Mbaracayú',         estadio: '', colores: ['#e4002b', '#003da5'] }, // Paraguay
    { nombre: 'Sportivo Lago Azul',                sigla: 'SLA', ciudad: 'Lago Azul',         estadio: '', colores: ['#0077c8', '#ffffff'] }, // Paraguay
    { nombre: 'Club 12 de Mayo',                   sigla: 'DMY', ciudad: 'Villa Mayo',        estadio: '', colores: ['#00843d', '#ffffff'] }, // Paraguay
    { nombre: 'Club Deportivo Huaca Grande',       sigla: 'CHG', ciudad: 'Huaca Grande',      estadio: '', colores: ['#003da5', '#ffd100'] }, // Perú
    { nombre: 'Atlético Andino',                   sigla: 'ATA', ciudad: 'Altiplano',         estadio: '', colores: ['#d2001f', '#111111'] }, // Perú
    { nombre: 'Deportivo Costa Verde',             sigla: 'DCV', ciudad: 'Costa Verde',       estadio: '', colores: ['#00843d', '#ffffff'] }, // Perú
    { nombre: 'Unión Amazonas',                    sigla: 'UAM', ciudad: 'Selva Baja',        estadio: '', colores: ['#ffd100', '#00843d'] }, // Perú
    { nombre: 'Club Sport Malecón',                sigla: 'CSM', ciudad: 'Malecón',           estadio: '', colores: ['#ffd100', '#111111'] }, // Ecuador
    { nombre: 'Deportivo Mitad del Mundo',         sigla: 'DMM', ciudad: 'Mitad del Mundo',   estadio: '', colores: ['#003da5', '#d2001f'] }, // Ecuador
    { nombre: 'Club Atlético Páramo',              sigla: 'CAP', ciudad: 'Páramo',            estadio: '', colores: ['#ffffff', '#5b2a86'] }, // Ecuador
    { nombre: 'Delfines del Pacífico',             sigla: 'DDL', ciudad: 'Bahía Delfín',      estadio: '', colores: ['#0077c8', '#ffffff'] }, // Ecuador
    { nombre: 'Club Técnico Volcanes',             sigla: 'CTV', ciudad: 'Volcanes',          estadio: '', colores: ['#e4002b', '#ffffff'] }, // Ecuador
    { nombre: 'Club Deportivo Illimani',           sigla: 'CDI', ciudad: 'Illimani',          estadio: '', colores: ['#4fb3e8', '#ffffff'] }, // Bolivia
    { nombre: 'Club Atlético Valle Alto',          sigla: 'CVA', ciudad: 'Valle Alto',        estadio: '', colores: ['#e4002b', '#ffffff'] }, // Bolivia
    { nombre: 'Club Real Tierras Bajas',           sigla: 'RTB', ciudad: 'Tierras Bajas',     estadio: '', colores: ['#00843d', '#ffffff'] }, // Bolivia
    { nombre: 'Club Mineros del Cerro Rico',       sigla: 'MCR', ciudad: 'Cerro Rico',        estadio: '', colores: ['#5b2a86', '#ffd100'] }, // Bolivia
    { nombre: 'Deportivo Llanos Orientales',       sigla: 'DLO', ciudad: 'Llanos Orientales', estadio: '', colores: ['#d2001f', '#ffd100'] }, // Venezuela
    { nombre: 'Club Atlético Ávila',               sigla: 'CAV', ciudad: 'El Ávila',          estadio: '', colores: ['#7a0019', '#ffffff'] }, // Venezuela
    { nombre: 'Unión Costa Oriental',              sigla: 'UCO', ciudad: 'Costa Oriental',    estadio: '', colores: ['#003da5', '#ffffff'] }  // Venezuela
  ]
};
