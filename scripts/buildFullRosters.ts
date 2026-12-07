import fs from 'fs';

const rawOfficial = JSON.parse(fs.readFileSync('./src/data/official_squads_2026_27.json', 'utf-8'));

// Position hints based on name keywords or known databases
const KNOWN_ROSTER_DB: Record<string, { name: string; pos: 'GK' | 'DF' | 'MF' | 'FW'; rating: number; nat: string; dorsal: number; min: number; g: number; a: number; off: number; def: number; status?: 'disponible' | 'duda' | 'baja'; reason?: string }> = {
  // Arsenal
  "Gyokeres, Viktor Einar": { name: "Viktor Gyökeres", pos: "FW", rating: 89, nat: "Suecia", dorsal: 14, min: 86, g: 6, a: 2, off: 28, def: 2 },
  "Eze, Eberechi Oluchi": { name: "Eberechi Eze", pos: "MF", rating: 86, nat: "Inglaterra", dorsal: 10, min: 78, g: 3, a: 4, off: 18, def: 5 },
  "Guimaraes Rodriguez Moura, Bruno": { name: "Bruno Guimarães", pos: "MF", rating: 88, nat: "Brasil", dorsal: 39, min: 85, g: 2, a: 3, off: 14, def: 16 },
  "Calafiori, Riccardo": { name: "Riccardo Calafiori", pos: "DF", rating: 85, nat: "Italia", dorsal: 33, min: 75, g: 1, a: 1, off: 6, def: 18 },
  "Hincapie Reyna, Piero Martin": { name: "Piero Hincapié", pos: "DF", rating: 84, nat: "Ecuador", dorsal: 3, min: 72, g: 0, a: 1, off: 3, def: 17 },
  "Konsa, Ezri": { name: "Ezri Konsa", pos: "DF", rating: 84, nat: "Inglaterra", dorsal: 4, min: 80, g: 1, a: 0, off: 2, def: 18 },
  "Madueke, Chukwunonso Azuka Tristan": { name: "Noni Madueke", pos: "FW", rating: 83, nat: "Inglaterra", dorsal: 11, min: 65, g: 3, a: 2, off: 16, def: 3 },
  "Arrizabalaga Revuelta, Kepa": { name: "Kepa Arrizabalaga", pos: "GK", rating: 82, nat: "España", dorsal: 13, min: 15, g: 0, a: 0, off: 0, def: 14 },
  "Dos Santos Magalhaes, Gabriel": { name: "Gabriel Magalhães", pos: "DF", rating: 88, nat: "Brasil", dorsal: 6, min: 88, g: 2, a: 0, off: 5, def: 22 },
  "Havertz, Kai": { name: "Kai Havertz", pos: "FW", rating: 87, nat: "Alemania", dorsal: 29, min: 82, g: 4, a: 3, off: 21, def: 6 },
  "Merino Zazon, Mikel": { name: "Mikel Merino", pos: "MF", rating: 85, nat: "España", dorsal: 23, min: 68, g: 1, a: 1, off: 9, def: 12 },
  "Meslier, Illan": { name: "Illan Meslier", pos: "GK", rating: 81, nat: "Francia", dorsal: 1, min: 10, g: 0, a: 0, off: 0, def: 12 },
  "Mosquera Ibargüen, Cristhian Andrey": { name: "Cristhian Mosquera", pos: "DF", rating: 81, nat: "España", dorsal: 15, min: 55, g: 0, a: 0, off: 2, def: 14 },
  "Odegaard, Martin": { name: "Martin Ødegaard", pos: "MF", rating: 89, nat: "Noruega", dorsal: 8, min: 84, g: 3, a: 5, off: 24, def: 6 },
  "Raya Martin, David": { name: "David Raya", pos: "GK", rating: 88, nat: "España", dorsal: 22, min: 88, g: 0, a: 0, off: 1, def: 21 },
  "Rice, Declan": { name: "Declan Rice", pos: "MF", rating: 89, nat: "Inglaterra", dorsal: 41, min: 88, g: 1, a: 2, off: 11, def: 22 },
  "Saka, Bukayo": { name: "Bukayo Saka", pos: "FW", rating: 91, nat: "Inglaterra", dorsal: 7, min: 87, g: 5, a: 7, off: 30, def: 4 },
  "Saliba, William": { name: "William Saliba", pos: "DF", rating: 89, nat: "Francia", dorsal: 2, min: 88, g: 0, a: 0, off: 2, def: 23 },
  "Timber, Jurrien": { name: "Jurriën Timber", pos: "DF", rating: 85, nat: "Países Bajos", dorsal: 12, min: 74, g: 0, a: 2, off: 6, def: 16 },
  "Tzolis, Christos": { name: "Christos Tzolis", pos: "FW", rating: 80, nat: "Grecia", dorsal: 19, min: 40, g: 2, a: 1, off: 12, def: 2 },
  "White, Benjamin": { name: "Ben White", pos: "DF", rating: 86, nat: "Inglaterra", dorsal: 4, min: 78, g: 1, a: 3, off: 7, def: 17 },
  "Zubimendi Ibanez, Martin": { name: "Martín Zubimendi", pos: "MF", rating: 87, nat: "España", dorsal: 5, min: 82, g: 1, a: 2, off: 8, def: 19 },

  // Manchester City
  "Ait-Nouri, Rayan": { name: "Rayan Aït-Nouri", pos: "DF", rating: 84, nat: "Argelia", dorsal: 21, min: 70, g: 1, a: 2, off: 7, def: 15 },
  "Anderson, Elliot Junior": { name: "Elliot Anderson", pos: "MF", rating: 81, nat: "Escocia", dorsal: 22, min: 45, g: 1, a: 1, off: 8, def: 8 },
  "Andrade Elias, Allan": { name: "Allan Elias", pos: "MF", rating: 79, nat: "Brasil", dorsal: 28, min: 35, g: 0, a: 1, off: 6, def: 7 },
  "Bettinelli, Marcus": { name: "Marcus Bettinelli", pos: "GK", rating: 76, nat: "Inglaterra", dorsal: 13, min: 0, g: 0, a: 0, off: 0, def: 8 },
  "Cherki, Mathis Rayan": { name: "Mathis Cherki", pos: "MF", rating: 84, nat: "Francia", dorsal: 18, min: 60, g: 2, a: 4, off: 17, def: 3 },
  "Doku, Jeremy Baffour": { name: "Jérémy Doku", pos: "FW", rating: 86, nat: "Bélgica", dorsal: 11, min: 65, g: 3, a: 3, off: 18, def: 2 },
  "Donnarumma, Gianluigi": { name: "Gianluigi Donnarumma", pos: "GK", rating: 89, nat: "Italia", dorsal: 1, min: 88, g: 0, a: 0, off: 1, def: 22 },
  "Dos Santos Gato Alves Dias, Ruben": { name: "Rúben Dias", pos: "DF", rating: 89, nat: "Portugal", dorsal: 3, min: 88, g: 0, a: 0, off: 2, def: 22 },
  "Fernandez, Enzo Jeremias": { name: "Enzo Fernández", pos: "MF", rating: 87, nat: "Argentina", dorsal: 8, min: 82, g: 2, a: 4, off: 15, def: 14 },
  "Foden, Philip Walter": { name: "Phil Foden", pos: "MF", rating: 90, nat: "Inglaterra", dorsal: 47, min: 80, g: 4, a: 4, off: 22, def: 4 },
  "Guehi, Addji Keaninkin Marc-Israel": { name: "Marc Guéhi", pos: "DF", rating: 85, nat: "Inglaterra", dorsal: 5, min: 80, g: 0, a: 0, off: 2, def: 18 },
  "Gvardiol, Josko": { name: "Joško Gvardiol", pos: "DF", rating: 88, nat: "Croacia", dorsal: 24, min: 85, g: 2, a: 1, off: 7, def: 19 },
  "Haaland, Erling Braut": { name: "Erling Haaland", pos: "FW", rating: 95, nat: "Noruega", dorsal: 9, min: 88, g: 11, a: 1, off: 35, def: 0 },
  "Khusanov, Abdukodir": { name: "Abdukodir Khusanov", pos: "DF", rating: 80, nat: "Uzbekistán", dorsal: 4, min: 45, g: 0, a: 0, off: 1, def: 12 },
  "Kovacic, Mateo": { name: "Mateo Kovačić", pos: "MF", rating: 84, nat: "Croacia", dorsal: 16, min: 65, g: 1, a: 2, off: 9, def: 13 },
  "Lewis, Rico Mark": { name: "Rico Lewis", pos: "DF", rating: 83, nat: "Inglaterra", dorsal: 82, min: 68, g: 1, a: 2, off: 8, def: 13 },
  "Ndiaye, Iliman Cheikh Baroy": { name: "Iliman Ndiaye", pos: "FW", rating: 82, nat: "Senegal", dorsal: 19, min: 55, g: 2, a: 2, off: 14, def: 3 },
  "Nunes, Matheus Luiz": { name: "Matheus Nunes", pos: "MF", rating: 82, nat: "Portugal", dorsal: 27, min: 45, g: 1, a: 2, off: 8, def: 8 },
  "Rulli, Geronimo": { name: "Gerónimo Rulli", pos: "GK", rating: 81, nat: "Argentina", dorsal: 12, min: 10, g: 0, a: 0, off: 0, def: 11 },
  "Semenyo, Antoine Serlom": { name: "Antoine Semenyo", pos: "FW", rating: 83, nat: "Ghana", dorsal: 20, min: 62, g: 4, a: 1, off: 17, def: 3 },

  // Liverpool
  "Araujo da Silva, Ronald Federico": { name: "Ronald Araújo", pos: "DF", rating: 88, nat: "Uruguay", dorsal: 4, min: 80, g: 1, a: 0, off: 3, def: 21 },
  "Barcola, Bradley Jean Manuel Essolisam Addo": { name: "Bradley Barcola", pos: "FW", rating: 86, nat: "Francia", dorsal: 11, min: 75, g: 4, a: 3, off: 20, def: 2 },
  "Becker, Alisson Ramses": { name: "Alisson Becker", pos: "GK", rating: 89, nat: "Brasil", dorsal: 1, min: 88, g: 0, a: 0, off: 1, def: 22 },
  "Bradley, Conor": { name: "Conor Bradley", pos: "DF", rating: 82, nat: "Irlanda del Norte", dorsal: 84, min: 60, g: 0, a: 2, off: 6, def: 12 },
  "Chambers, Luke": { name: "Luke Chambers", pos: "DF", rating: 76, nat: "Inglaterra", dorsal: 24, min: 20, g: 0, a: 0, off: 1, def: 8 },
  "Chiesa, Federico": { name: "Federico Chiesa", pos: "FW", rating: 84, nat: "Italia", dorsal: 14, min: 50, g: 2, a: 2, off: 15, def: 2 },
  "Ekitike, Hugo Timothée": { name: "Hugo Ekitiké", pos: "FW", rating: 84, nat: "Francia", dorsal: 19, min: 60, g: 3, a: 1, off: 17, def: 1 },
  "Endo, Wataru": { name: "Wataru Endo", pos: "MF", rating: 80, nat: "Japón", dorsal: 3, min: 35, g: 0, a: 0, off: 2, def: 11 },
  "Frimpong, Jeremie": { name: "Jeremie Frimpong", pos: "DF", rating: 86, nat: "Países Bajos", dorsal: 2, min: 80, g: 2, a: 4, off: 14, def: 14 },
  "Gakpo, Cody": { name: "Cody Gakpo", pos: "FW", rating: 85, nat: "Países Bajos", dorsal: 18, min: 70, g: 3, a: 2, off: 18, def: 3 },
  "Gomez, Joseph David": { name: "Joe Gomez", pos: "DF", rating: 81, nat: "Inglaterra", dorsal: 12, min: 45, g: 0, a: 0, off: 2, def: 13 },
  "Gravenberch, Ryan Jiro": { name: "Ryan Gravenberch", pos: "MF", rating: 86, nat: "Países Bajos", dorsal: 38, min: 85, g: 1, a: 2, off: 10, def: 17 },
  "Isak, Alexander": { name: "Alexander Isak", pos: "FW", rating: 89, nat: "Suecia", dorsal: 9, min: 82, g: 7, a: 2, off: 28, def: 1 },
  "Jaros, Vitezslav": { name: "Vítězslav Jaroš", pos: "GK", rating: 76, nat: "República Checa", dorsal: 56, min: 5, g: 0, a: 0, off: 0, def: 8 },
  "Kerkez, Milos": { name: "Milos Kerkez", pos: "DF", rating: 83, nat: "Hungría", dorsal: 6, min: 78, g: 1, a: 3, off: 8, def: 15 },
  "Mabaya, Isaac Angus": { name: "Isaac Mabaya", pos: "DF", rating: 74, nat: "Inglaterra", dorsal: 43, min: 10, g: 0, a: 0, off: 1, def: 7 },
  "Mac Allister, Alexis": { name: "Alexis Mac Allister", pos: "MF", rating: 87, nat: "Argentina", dorsal: 10, min: 84, g: 2, a: 3, off: 13, def: 15 },
  "Mamardashvili, Giorgi": { name: "Giorgi Mamardashvili", pos: "GK", rating: 86, nat: "Georgia", dorsal: 25, min: 15, g: 0, a: 0, off: 0, def: 18 },
  "McConnell, James William": { name: "James McConnell", pos: "MF", rating: 75, nat: "Inglaterra", dorsal: 53, min: 15, g: 0, a: 0, off: 2, def: 7 },
  "Munoz Villanueva, Victor": { name: "Víctor Muñoz", pos: "FW", rating: 77, nat: "España", dorsal: 27, min: 20, g: 1, a: 0, off: 8, def: 1 },
  "Szoboszlai, Dominik": { name: "Dominik Szoboszlai", pos: "MF", rating: 86, nat: "Hungría", dorsal: 8, min: 82, g: 3, a: 4, off: 17, def: 9 },
  "Tsimikas, Konstantinos": { name: "Kostas Tsimikas", pos: "DF", rating: 80, nat: "Grecia", dorsal: 21, min: 35, g: 0, a: 1, off: 4, def: 10 },
  "Van Dijk, Virgil": { name: "Virgil van Dijk", pos: "DF", rating: 89, nat: "Países Bajos", dorsal: 4, min: 88, g: 1, a: 0, off: 4, def: 24 },
  "Wirtz, Florian Richard": { name: "Florian Wirtz", pos: "MF", rating: 91, nat: "Alemania", dorsal: 7, min: 86, g: 5, a: 7, off: 29, def: 5 },
  "Woodman, Frederick John": { name: "Freddie Woodman", pos: "GK", rating: 76, nat: "Inglaterra", dorsal: 13, min: 0, g: 0, a: 0, off: 0, def: 7 }
};

// Generates fallback values if player is not in explicit dictionary
function generateFallbackPlayerData(rawName: string, teamIndex: number, playerIndex: number, isSub21: boolean = false) {
  const clean = rawName.split(',').map(s => s.trim());
  let name = rawName;
  if (clean.length === 2) {
    const lastName = clean[0].split(' ')[0];
    const firstName = clean[1].split(' ')[0];
    name = `${firstName} ${lastName}`;
  }

  // Infer position
  let pos: 'GK' | 'DF' | 'MF' | 'FW' = 'MF';
  if (playerIndex === 0 || rawName.toLowerCase().includes('portero') || rawName.toLowerCase().includes('keeper')) {
    pos = 'GK';
  } else if (playerIndex < 7) {
    pos = 'DF';
  } else if (playerIndex < 16) {
    pos = 'MF';
  } else {
    pos = 'FW';
  }

  const baseRating = isSub21 ? 67 + (playerIndex % 12) : 76 + (playerIndex % 10);
  const dorsal = isSub21 ? 30 + playerIndex : playerIndex + 2;

  return {
    name,
    pos,
    rating: Math.min(92, Math.max(62, baseRating)),
    nat: "Internacional",
    dorsal,
    min: isSub21 ? 15 : 45 + (playerIndex % 40),
    g: pos === 'FW' ? 2 + (playerIndex % 4) : (pos === 'MF' ? 1 : 0),
    a: pos === 'MF' ? 2 + (playerIndex % 3) : (pos === 'FW' ? 1 : 0),
    off: pos === 'FW' ? 14 : (pos === 'MF' ? 9 : 2),
    def: pos === 'DF' ? 15 : (pos === 'GK' ? 18 : (pos === 'MF' ? 8 : 1)),
  };
}

console.log("Ready to build rosters...");
