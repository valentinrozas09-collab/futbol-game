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
     Los primeros 16 arrancan en Primera y los otros 16 en Nacional
     (después cambian por ascensos y descensos). */
  clubes: [
    { nombre: 'Atlético Puerto Brisa',        sigla: 'APB', ciudad: 'Puerto Brisa',   estadio: '', colores: ['#c8102e', '#ffffff'] },
    { nombre: 'Club Deportivo Valle Alto',    sigla: 'DVA', ciudad: 'Valle Alto',     estadio: '', colores: ['#003da5', '#ffd100'] },
    { nombre: 'Unión San Telmar',             sigla: 'UST', ciudad: 'San Telmar',     estadio: '', colores: ['#ffffff', '#1a1a1a'] },
    { nombre: 'Racing Monte Claro',           sigla: 'RMC', ciudad: 'Monte Claro',    estadio: '', colores: ['#74b4e8', '#ffffff'] },
    { nombre: 'Sportivo Las Piedras Rojas',   sigla: 'SPR', ciudad: 'Piedras Rojas',  estadio: '', colores: ['#9b1b30', '#0b2d6b'] },
    { nombre: 'Estudiantes de Villa Serena',  sigla: 'EVS', ciudad: 'Villa Serena',   estadio: '', colores: ['#e30613', '#ffffff'] },
    { nombre: 'Defensores del Puerto Norte',  sigla: 'DPN', ciudad: 'Puerto Norte',   estadio: '', colores: ['#006b3f', '#ffffff'] },
    { nombre: 'Club Ferroviario Central',     sigla: 'FCC', ciudad: 'Ciudad Central', estadio: '', colores: ['#f7a600', '#1b1b1b'] },
    { nombre: 'Independiente del Lago',       sigla: 'IDL', ciudad: 'Lago Grande',    estadio: '', colores: ['#d50032', '#d50032'] },
    { nombre: 'Juventud Unida de Río Hondo',  sigla: 'JRH', ciudad: 'Río Hondo',      estadio: '', colores: ['#00843d', '#ffd200'] },
    { nombre: 'Talleres de Barranca',         sigla: 'TDB', ciudad: 'Barranca',       estadio: '', colores: ['#002b7f', '#ffffff'] },
    { nombre: 'Club Atlético Cerro Verde',    sigla: 'ACV', ciudad: 'Cerro Verde',    estadio: '', colores: ['#2f8f3a', '#ffffff'] },
    { nombre: 'Gimnasia de San Albano',       sigla: 'GSA', ciudad: 'San Albano',     estadio: '', colores: ['#13294b', '#ffffff'] },
    { nombre: 'Olimpo de Bahía Dorada',       sigla: 'OBD', ciudad: 'Bahía Dorada',   estadio: '', colores: ['#ffcc00', '#1a1a1a'] },
    { nombre: 'Sarmiento de Llanura',         sigla: 'SLL', ciudad: 'Llanura',        estadio: '', colores: ['#00a650', '#ffffff'] },
    { nombre: 'Deportivo Altiplano',          sigla: 'DAL', ciudad: 'Altiplano',      estadio: '', colores: ['#6a1b9a', '#ffffff'] },
    // ---- arrancan en Nacional ----
    { nombre: 'Club Social Arroyo Seco',      sigla: 'CAS', ciudad: 'Arroyo Seco',    estadio: '', colores: ['#e85d04', '#1a1a1a'] },
    { nombre: 'Atlético Los Molinos',         sigla: 'ALM', ciudad: 'Los Molinos',    estadio: '', colores: ['#1565c0', '#ffffff'] },
    { nombre: 'Huracán de Punta Alta',        sigla: 'HPA', ciudad: 'Punta Alta',     estadio: '', colores: ['#ffffff', '#c8102e'] },
    { nombre: 'Club Almagro Sur',             sigla: 'CAL', ciudad: 'Almagro Sur',    estadio: '', colores: ['#0d47a1', '#1a1a1a'] },
    { nombre: 'Tigre de la Ribera',           sigla: 'TRI', ciudad: 'La Ribera',      estadio: '', colores: ['#003399', '#e30613'] },
    { nombre: 'Deportivo Laguna Azul',        sigla: 'DLA', ciudad: 'Laguna Azul',    estadio: '', colores: ['#00b4d8', '#ffffff'] },
    { nombre: 'Club Mitre de Cañada',         sigla: 'MDC', ciudad: 'Cañada',         estadio: '', colores: ['#fdd835', '#1a1a1a'] },
    { nombre: 'Atlético Tres Cruces',         sigla: 'ATC', ciudad: 'Tres Cruces',    estadio: '', colores: ['#b71c1c', '#ffffff'] },
    { nombre: 'Brown de Puerto Viejo',        sigla: 'BPV', ciudad: 'Puerto Viejo',   estadio: '', colores: ['#7b5e3b', '#ffffff'] },
    { nombre: 'Club Comercio Unido',          sigla: 'CCU', ciudad: 'Villa Comercio', estadio: '', colores: ['#2e7d32', '#ffeb3b'] },
    { nombre: 'Argentino de la Meseta',       sigla: 'ADM', ciudad: 'La Meseta',      estadio: '', colores: ['#4fc3f7', '#ffffff'] },
    { nombre: 'Defensa del Oeste',            sigla: 'DDO', ciudad: 'Ciudad Oeste',   estadio: '', colores: ['#1b5e20', '#ffc107'] },
    { nombre: 'Club Atlético Pampa Honda',    sigla: 'CPH', ciudad: 'Pampa Honda',    estadio: '', colores: ['#880e4f', '#ffffff'] },
    { nombre: 'Villa Dálmine del Sol',        sigla: 'VDS', ciudad: 'Villa del Sol',  estadio: '', colores: ['#8d6e63', '#ffffff'] },
    { nombre: 'Club Estrella del Sur',        sigla: 'CES', ciudad: 'Estrella',       estadio: '', colores: ['#283593', '#ffeb3b'] },
    { nombre: 'Sportivo Quebrada Fría',       sigla: 'SQF', ciudad: 'Quebrada Fría',  estadio: '', colores: ['#455a64', '#e53935'] }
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
