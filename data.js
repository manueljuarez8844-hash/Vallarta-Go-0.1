// Base de datos de lugares con coordenadas reales de Puerto Vallarta
const LOCATIONS = [
    {
        id: "caballito",
        name: "Caballito de Mar",
        lat: 20.6097,
        lng: -105.2300,
        category: "COMUN",
        xp: 50,
        tmClassName: "Caballito de Mar", // Debe coincidir EXACTAMENTE con la clase en tu Teachable Machine
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Caballito_de_mar%2C_Puerto_Vallarta.jpg/320px-Caballito_de_mar%2C_Puerto_Vallarta.jpg",
        description: "Escultura icónica de 4.5 metros de altura creada por Alejandro Colunga en 1976.",
        importance: "Símbolo oficial de la ciudad y una de las obras más fotografiadas del Malecón.",
        fact: "Originalmente fue pintada de colores brillantes, pero el clima la desgastó hasta dejarla de bronce."
    },
    {
        id: "arcos",
        name: "Arcos del Malecón",
        lat: 20.6085,
        lng: -105.2315,
        category: "COMUN",
        xp: 50,
        tmClassName: "Arcos del Malecon",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Arcos_del_Malec%C3%B3n.jpg/320px-Arcos_del_Malec%C3%B3n.jpg",
        description: "Conjunto de arcos de ladrillo que representan las puertas de entrada a la ciudad.",
        importance: "Homenaje a la arquitectura colonial y punto de encuentro cultural.",
        fact: "Fueron restaurados en 2016 para recuperar su color y estructura original."
    },
    {
        id: "parroquia",
        name: "Parroquia de Nuestra Señora de Guadalupe",
        lat: 20.6095,
        lng: -105.2345,
        category: "COMUN",
        xp: 75,
        tmClassName: "Parroquia",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Parroquia_de_Nuestra_Se%C3%B1ora_de_Guadalupe%2C_Puerto_Vallarta.jpg/320px-Parroquia_de_Nuestra_Se%C3%B1ora_de_Guadalupe%2C_Puerto_Vallarta.jpg",
        description: "Templo religioso construido entre 1903 y 1951 con una distintiva corona en su torre.",
        importance: "Centro espiritual y arquitectónico más importante de Puerto Vallarta.",
        fact: "La corona en la torre fue añadida en 1951 y está hecha de acero inoxidable."
    },
    {
        id: "muelle",
        name: "Muelle de los Muertos",
        lat: 20.6025,
        lng: -105.2375,
        category: "COMUN",
        xp: 50,
        tmClassName: "Muelle",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Muelle_de_los_Muertos_Puerto_Vallarta.jpg/320px-Muelle_de_los_Muertos_Puerto_Vallarta.jpg",
        description: "Embarcadero histórico en la Zona Romántica, famoso por sus atardeceres.",
        importance: "Antiguo punto de llegada de marineros y comerciantes, hoy es un ícono turístico.",
        fact: "Su nombre proviene de una antigua leyenda sobre un cementerio indígena en la zona."
    },
    {
        id: "cuale",
        name: "Isla del Río Cuale",
        lat: 20.6045,
        lng: -105.2355,
        category: "COMUN",
        xp: 60,
        tmClassName: "Isla Cuale",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Isla_del_Rio_Cuale.jpg/320px-Isla_del_Rio_Cuale.jpg",
        description: "Isla en medio del río Cuale que alberga un mercado de artesanías y la torre del reloj.",
        importance: "Pulso cultural y comercial de la ciudad, separa la Zona Romántica del centro.",
        fact: "La Torre del Reloj fue un regalo de la comunidad alemana a principios del siglo XX."
    },
    {
        id: "malecon",
        name: "Malecón de Puerto Vallarta",
        lat: 20.6105,
        lng: -105.2325,
        category: "COMUN",
        xp: 40,
        tmClassName: "Malecon",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Malecon_Puerto_Vallarta.jpg/320px-Malecon_Puerto_Vallarta.jpg",
        description: "Paseo marítimo de 4 km lleno de esculturas, restaurantes y vistas al océano.",
        importance: "Columna vertebral del turismo y la vida nocturna de la ciudad.",
        fact: "Fue construido originalmente en la década de 1930 como un muro de contención."
    }
];

// Estado inicial del jugador
const DEFAULT_STATE = {
    xp: 0,
    level: 1,
    discovered: [], // Array de IDs de lugares descubiertos
    soundEnabled: true,
    lastPlayed: new Date().toISOString()
};
