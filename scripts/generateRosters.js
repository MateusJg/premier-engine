import fs from 'fs';
import path from 'path';

const officialData = JSON.parse(fs.readFileSync('./src/data/official_squads_2026_27.json', 'utf-8'));

// Helper to clean up name: "Gyokeres, Viktor Einar" -> "Viktor Gyökeres"
function cleanName(officialName) {
  const parts = officialName.split(',').map(s => s.trim());
  if (parts.length === 2) {
    const lastName = parts[0];
    const firstNames = parts[1].split(' ');
    const firstName = firstNames[0];
    // Return friendly name
    return `${firstName} ${lastName}`;
  }
  return officialName;
}

// Special dictionary for common friendly football names
const KNOWN_NAMES = {
  // Arsenal
  "Gyokeres, Viktor Einar": { name: "Viktor Gyökeres", pos: "FW", rating: 89, nat: "Suecia", no: 14, min: 86, g: 6, a: 2, off: 28, def: 2 },
  "Eze, Eberechi Oluchi": { name: "Eberechi Eze", pos: "MF", rating: 86, nat: "Inglaterra", no: 10, min: 78, g: 3, a: 4, off: 18, def: 5 },
  "Guimaraes Rodriguez Moura, Bruno": { name: "Bruno Guimarães", pos: "MF", rating: 88, nat: "Brasil", no: 39, min: 85, g: 2, a: 3, off: 14, def: 16 },
  "Calafiori, Riccardo": { name: "Riccardo Calafiori", pos: "DF", rating: 85, nat: "Italia", no: 33, min: 75, g: 1, a: 1, off: 6, def: 18 },
  "Hincapie Reyna, Piero Martin": { name: "Piero Hincapié", pos: "DF", rating: 84, nat: "Ecuador", no: 3, min: 72, g: 0, a: 1, off: 3, def: 17 },
  "Konsa, Ezri": { name: "Ezri Konsa", pos: "DF", rating: 84, nat: "Inglaterra", no: 4, min: 80, g: 1, a: 0, off: 2, def: 18 },
  "Madueke, Chukwunonso Azuka Tristan": { name: "Noni Madueke", pos: "FW", rating: 83, nat: "Inglaterra", no: 11, min: 65, g: 3, a: 2, off: 16, def: 3 },
  "Arrizabalaga Revuelta, Kepa": { name: "Kepa Arrizabalaga", pos: "GK", rating: 82, nat: "España", no: 13, min: 15, g: 0, a: 0, off: 0, def: 14 },
  "Dos Santos Magalhaes, Gabriel": { name: "Gabriel Magalhães", pos: "DF", rating: 88, nat: "Brasil", no: 6, min: 88, g: 2, a: 0, off: 5, def: 22 },
  "Havertz, Kai": { name: "Kai Havertz", pos: "FW", rating: 87, nat: "Alemania", no: 29, min: 82, g: 4, a: 3, off: 21, def: 6 },
  "Merino Zazon, Mikel": { name: "Mikel Merino", pos: "MF", rating: 85, nat: "España", no: 23, min: 68, g: 1, a: 1, off: 9, def: 12 },
  "Meslier, Illan": { name: "Illan Meslier", pos: "GK", rating: 81, nat: "Francia", no: 1, min: 10, g: 0, a: 0, off: 0, def: 12 },
  "Mosquera Ibargüen, Cristhian Andrey": { name: "Cristhian Mosquera", pos: "DF", rating: 81, nat: "España", no: 15, min: 55, g: 0, a: 0, off: 2, def: 14 },
  "Odegaard, Martin": { name: "Martin Ødegaard", pos: "MF", rating: 89, nat: "Noruega", no: 8, min: 84, g: 3, a: 5, off: 24, def: 6 },
  "Raya Martin, David": { name: "David Raya", pos: "GK", rating: 88, nat: "España", no: 22, min: 88, g: 0, a: 0, off: 1, def: 21 },
  "Rice, Declan": { name: "Declan Rice", pos: "MF", rating: 89, nat: "Inglaterra", no: 41, min: 88, g: 1, a: 2, off: 11, def: 22 },
  "Saka, Bukayo": { name: "Bukayo Saka", pos: "FW", rating: 91, nat: "Inglaterra", no: 7, min: 87, g: 5, a: 7, off: 30, def: 4 },
  "Saliba, William": { name: "William Saliba", pos: "DF", rating: 89, nat: "Francia", no: 2, min: 88, g: 0, a: 0, off: 2, def: 23 },
  "Timber, Jurrien": { name: "Jurriën Timber", pos: "DF", rating: 85, nat: "Países Bajos", no: 12, min: 74, g: 0, a: 2, off: 6, def: 16 },
  "Tzolis, Christos": { name: "Christos Tzolis", pos: "FW", rating: 80, nat: "Grecia", no: 19, min: 40, g: 2, a: 1, off: 12, def: 2 },
  "White, Benjamin": { name: "Ben White", pos: "DF", rating: 86, nat: "Inglaterra", no: 4, min: 78, g: 1, a: 3, off: 7, def: 17 },
  "Zubimendi Ibanez, Martin": { name: "Martín Zubimendi", pos: "MF", rating: 87, nat: "España", no: 5, min: 82, g: 1, a: 2, off: 8, def: 19 },

  // Manchester City
  "Ait-Nouri, Rayan": { name: "Rayan Aït-Nouri", pos: "DF", rating: 84, nat: "Argelia", no: 21, min: 70, g: 1, a: 2, off: 7, def: 15 },
  "Anderson, Elliot Junior": { name: "Elliot Anderson", pos: "MF", rating: 81, nat: "Escocia", no: 22, min: 45, g: 1, a: 1, off: 8, def: 8 },
  "Andrade Elias, Allan": { name: "Allan Elias", pos: "MF", rating: 79, nat: "Brasil", no: 28, min: 35, g: 0, a: 1, off: 6, def: 7 },
  "Bettinelli, Marcus": { name: "Marcus Bettinelli", pos: "GK", rating: 76, nat: "Inglaterra", no: 13, min: 0, g: 0, a: 0, off: 0, def: 8 },
  "Cherki, Mathis Rayan": { name: "Mathis Cherki", pos: "MF", rating: 84, nat: "Francia", no: 18, min: 60, g: 2, a: 4, off: 17, def: 3 },
  "Doku, Jeremy Baffour": { name: "Jérémy Doku", pos: "FW", rating: 86, nat: "Bélgica", no: 11, min: 65, g: 3, a: 3, off: 18, def: 2 },
  "Donnarumma, Gianluigi": { name: "Gianluigi Donnarumma", pos: "GK", rating: 89, nat: "Italia", no: 1, min: 88, g: 0, a: 0, off: 1, def: 22 },
  "Dos Santos Gato Alves Dias, Ruben": { name: "Rúben Dias", pos: "DF", rating: 89, nat: "Portugal", no: 3, min: 88, g: 0, a: 0, off: 2, def: 22 },
  "Fernandez, Enzo Jeremias": { name: "Enzo Fernández", pos: "MF", rating: 87, nat: "Argentina", no: 8, min: 82, g: 2, a: 4, off: 15, def: 14 },
  "Foden, Philip Walter": { name: "Phil Foden", pos: "MF", rating: 90, nat: "Inglaterra", no: 47, min: 80, g: 4, a: 4, off: 22, def: 4 },
  "Guehi, Addji Keaninkin Marc-Israel": { name: "Marc Guéhi", pos: "DF", rating: 85, nat: "Inglaterra", no: 5, min: 80, g: 0, a: 0, off: 2, def: 18 },
  "Gvardiol, Josko": { name: "Joško Gvardiol", pos: "DF", rating: 88, nat: "Croacia", no: 24, min: 85, g: 2, a: 1, off: 7, def: 19 },
  "Haaland, Erling Braut": { name: "Erling Haaland", pos: "FW", rating: 95, nat: "Noruega", no: 9, min: 88, g: 11, a: 1, off: 35, def: 0 },
  "Khusanov, Abdukodir": { name: "Abdukodir Khusanov", pos: "DF", rating: 80, nat: "Uzbekistán", no: 4, min: 45, g: 0, a: 0, off: 1, def: 12 },
  "Kovacic, Mateo": { name: "Mateo Kovačić", pos: "MF", rating: 84, nat: "Croacia", no: 16, min: 65, g: 1, a: 2, off: 9, def: 13 },
  "Lewis, Rico Mark": { name: "Rico Lewis", pos: "DF", rating: 83, nat: "Inglaterra", no: 82, min: 68, g: 1, a: 2, off: 8, def: 13 },
  "Ndiaye, Iliman Cheikh Baroy": { name: "Iliman Ndiaye", pos: "FW", rating: 82, nat: "Senegal", no: 19, min: 55, g: 2, a: 2, off: 14, def: 3 },
  "Nunes, Matheus Luiz": { name: "Matheus Nunes", pos: "MF", rating: 82, nat: "Portugal", no: 27, min: 45, g: 1, a: 2, off: 8, def: 8 },
  "Rulli, Geronimo": { name: "Gerónimo Rulli", pos: "GK", rating: 81, nat: "Argentina", no: 12, min: 10, g: 0, a: 0, off: 0, def: 11 },
  "Semenyo, Antoine Serlom": { name: "Antoine Semenyo", pos: "FW", rating: 83, nat: "Ghana", no: 20, min: 62, g: 4, a: 1, off: 17, def: 3 },

  // Liverpool
  "Araujo da Silva, Ronald Federico": { name: "Ronald Araújo", pos: "DF", rating: 88, nat: "Uruguay", no: 4, min: 80, g: 1, a: 0, off: 3, def: 21 },
  "Barcola, Bradley Jean Manuel Essolisam Addo": { name: "Bradley Barcola", pos: "FW", rating: 86, nat: "Francia", no: 11, min: 75, g: 4, a: 3, off: 20, def: 2 },
  "Becker, Alisson Ramses": { name: "Alisson Becker", pos: "GK", rating: 89, nat: "Brasil", no: 1, min: 88, g: 0, a: 0, off: 1, def: 22 },
  "Bradley, Conor": { name: "Conor Bradley", pos: "DF", rating: 82, nat: "Irlanda del Norte", no: 84, min: 60, g: 0, a: 2, off: 6, def: 12 },
  "Chambers, Luke": { name: "Luke Chambers", pos: "DF", rating: 76, nat: "Inglaterra", no: 24, min: 20, g: 0, a: 0, off: 1, def: 8 },
  "Chiesa, Federico": { name: "Federico Chiesa", pos: "FW", rating: 84, nat: "Italia", no: 14, min: 50, g: 2, a: 2, off: 15, def: 2 },
  "Ekitike, Hugo Timothée": { name: "Hugo Ekitiké", pos: "FW", rating: 84, nat: "Francia", no: 19, min: 60, g: 3, a: 1, off: 17, def: 1 },
  "Endo, Wataru": { name: "Wataru Endo", pos: "MF", rating: 80, nat: "Japón", no: 3, min: 35, g: 0, a: 0, off: 2, def: 11 },
  "Frimpong, Jeremie": { name: "Jeremie Frimpong", pos: "DF", rating: 86, nat: "Países Bajos", no: 2, min: 80, g: 2, a: 4, off: 14, def: 14 },
  "Gakpo, Cody": { name: "Cody Gakpo", pos: "FW", rating: 85, nat: "Países Bajos", no: 18, min: 70, g: 3, a: 2, off: 18, def: 3 },
  "Gomez, Joseph David": { name: "Joe Gomez", pos: "DF", rating: 81, nat: "Inglaterra", no: 12, min: 45, g: 0, a: 0, off: 2, def: 13 },
  "Gravenberch, Ryan Jiro": { name: "Ryan Gravenberch", pos: "MF", rating: 86, nat: "Países Bajos", no: 38, min: 85, g: 1, a: 2, off: 10, def: 17 },
  "Isak, Alexander": { name: "Alexander Isak", pos: "FW", rating: 89, nat: "Suecia", no: 9, min: 82, g: 7, a: 2, off: 28, def: 1 },
  "Jaros, Vitezslav": { name: "Vítězslav Jaroš", pos: "GK", rating: 76, nat: "República Checa", no: 56, min: 5, g: 0, a: 0, off: 0, def: 8 },
  "Kerkez, Milos": { name: "Milos Kerkez", pos: "DF", rating: 83, nat: "Hungría", no: 6, min: 78, g: 1, a: 3, off: 8, def: 15 },
  "Mabaya, Isaac Angus": { name: "Isaac Mabaya", pos: "DF", rating: 74, nat: "Inglaterra", no: 43, min: 10, g: 0, a: 0, off: 1, def: 7 },
  "Mac Allister, Alexis": { name: "Alexis Mac Allister", pos: "MF", rating: 87, nat: "Argentina", no: 10, min: 84, g: 2, a: 3, off: 13, def: 15 },
  "Mamardashvili, Giorgi": { name: "Giorgi Mamardashvili", pos: "GK", rating: 86, nat: "Georgia", no: 25, min: 15, g: 0, a: 0, off: 0, def: 18 },
  "McConnell, James William": { name: "James McConnell", pos: "MF", rating: 75, nat: "Inglaterra", no: 53, min: 15, g: 0, a: 0, off: 2, def: 7 },
  "Munoz Villanueva, Victor": { name: "Víctor Muñoz", pos: "FW", rating: 77, nat: "España", no: 27, min: 20, g: 1, a: 0, off: 8, def: 1 },
  "Szoboszlai, Dominik": { name: "Dominik Szoboszlai", pos: "MF", rating: 86, nat: "Hungría", no: 8, min: 82, g: 3, a: 4, off: 17, def: 9 },
  "Tsimikas, Konstantinos": { name: "Kostas Tsimikas", pos: "DF", rating: 80, nat: "Grecia", no: 21, min: 35, g: 0, a: 1, off: 4, def: 10 },
  "Van Dijk, Virgil": { name: "Virgil van Dijk", pos: "DF", rating: 89, nat: "Países Bajos", no: 4, min: 88, g: 1, a: 0, off: 4, def: 24 },
  "Wirtz, Florian Richard": { name: "Florian Wirtz", pos: "MF", rating: 91, nat: "Alemania", no: 7, min: 86, g: 5, a: 7, off: 29, def: 5 },
  "Woodman, Frederick John": { name: "Freddie Woodman", pos: "GK", rating: 76, nat: "Inglaterra", no: 13, min: 0, g: 0, a: 0, off: 0, def: 7 },

  // Chelsea
  "Palmer, Cole": { name: "Cole Palmer", pos: "MF", rating: 90, nat: "Inglaterra", no: 20, min: 88, g: 7, a: 5, off: 32, def: 3 },
  "Caicedo Corozo, Moises Isaac": { name: "Moisés Caicedo", pos: "MF", rating: 87, nat: "Ecuador", no: 25, min: 88, g: 1, a: 2, off: 7, def: 21 },
  "Martinez Romero, Damián Emiliano": { name: "Emiliano Martínez", pos: "GK", rating: 88, nat: "Argentina", no: 1, min: 88, g: 0, a: 0, off: 1, def: 22 },
  "James, Reece": { name: "Reece James", pos: "DF", rating: 85, nat: "Inglaterra", no: 24, min: 65, g: 1, a: 2, off: 7, def: 16 },
  "Gusto, Malo Arthur": { name: "Malo Gusto", pos: "DF", rating: 83, nat: "Francia", no: 27, min: 72, g: 0, a: 3, off: 7, def: 14 },
  "Lavia, Romeo": { name: "Roméo Lavia", pos: "MF", rating: 83, nat: "Bélgica", no: 45, min: 60, g: 0, a: 1, off: 5, def: 14 },
  "Rogers, Morgan Elliot": { name: "Morgan Rogers", pos: "MF", rating: 84, nat: "Inglaterra", no: 18, min: 76, g: 3, a: 3, off: 17, def: 6 },
  "Lomba Neto, Pedro": { name: "Pedro Neto", pos: "FW", rating: 85, nat: "Portugal", no: 7, min: 75, g: 3, a: 4, off: 19, def: 2 },
  "Bynoe-Gittens, Jamie Jermaine": { name: "Jamie Bynoe-Gittens", pos: "FW", rating: 82, nat: "Inglaterra", no: 11, min: 60, g: 2, a: 2, off: 15, def: 2 },
  "Samuels Colwill, Levi Lamar": { name: "Levi Colwill", pos: "DF", rating: 84, nat: "Inglaterra", no: 6, min: 85, g: 1, a: 0, off: 2, def: 18 },
  "Fofana, Wesley Tidjan": { name: "Wesley Fofana", pos: "DF", rating: 84, nat: "Francia", no: 29, min: 78, g: 0, a: 0, off: 2, def: 18 },
  "Lacroix, Maxence Guy": { name: "Maxence Lacroix", pos: "DF", rating: 82, nat: "Francia", no: 4, min: 60, g: 0, a: 0, off: 1, def: 15 },
  "Barco, Valentin": { name: "Valentín Barco", pos: "DF", rating: 80, nat: "Argentina", no: 3, min: 45, g: 0, a: 1, off: 6, def: 11 },
  "Chavarria Perez, Josep Maria": { name: "Pep Chavarría", pos: "DF", rating: 78, nat: "España", no: 15, min: 35, g: 0, a: 0, off: 3, def: 11 },
  "Henderson, Jordan Brian": { name: "Jordan Henderson", pos: "MF", rating: 79, nat: "Inglaterra", no: 14, min: 40, g: 0, a: 1, off: 4, def: 11 },
  "Junqueira De Jesus, Joao Pedro": { name: "João Pedro", pos: "FW", rating: 84, nat: "Brasil", no: 9, min: 75, g: 5, a: 2, off: 22, def: 2 },
  "Emegha, Emmanuel": { name: "Emmanuel Emegha", pos: "FW", rating: 80, nat: "Países Bajos", no: 19, min: 45, g: 2, a: 0, off: 14, def: 1 },
  "Welbeck, Daniel": { name: "Danny Welbeck", pos: "FW", rating: 80, nat: "Inglaterra", no: 17, min: 45, g: 2, a: 1, off: 13, def: 2 },
  "Sharman-Lowe, Teddy Samuel": { name: "Teddy Sharman-Lowe", pos: "GK", rating: 74, nat: "Inglaterra", no: 40, min: 0, g: 0, a: 0, off: 0, def: 6 },
  "Slonina, Gabriel Pawel": { name: "Gabriel Slonina", pos: "GK", rating: 77, nat: "Estados Unidos", no: 12, min: 10, g: 0, a: 0, off: 0, def: 10 },

  // Manchester United
  "Borges Fernandes, Bruno Miguel": { name: "Bruno Fernandes", pos: "MF", rating: 89, nat: "Portugal", no: 8, min: 88, g: 4, a: 6, off: 26, def: 7 },
  "De Ligt, Matthijs": { name: "Matthijs de Ligt", pos: "DF", rating: 87, nat: "Países Bajos", no: 4, min: 85, g: 1, a: 0, off: 3, def: 21 },
  "Sesko, Benjamin": { name: "Benjamin Šeško", pos: "FW", rating: 86, nat: "Eslovenia", no: 9, min: 78, g: 5, a: 1, off: 24, def: 1 },
  "Santos Carneiro da Cunha, Matheus": { name: "Matheus Cunha", pos: "FW", rating: 85, nat: "Brasil", no: 10, min: 75, g: 4, a: 3, off: 20, def: 2 },
  "Mbeumo, Bryan Tetsadong Marceau": { name: "Bryan Mbeumo", pos: "FW", rating: 84, nat: "Camerún", no: 19, min: 78, g: 4, a: 2, off: 19, def: 3 },
  "Rashford, Marcus": { name: "Marcus Rashford", pos: "FW", rating: 83, nat: "Inglaterra", no: 11, min: 68, g: 3, a: 2, off: 17, def: 2 },
  "Mount, Mason Tony": { name: "Mason Mount", pos: "MF", rating: 82, nat: "Inglaterra", no: 7, min: 55, g: 1, a: 2, off: 11, def: 8 },
  "Noom Quomah Baleba, Carlos": { name: "Carlos Baleba", pos: "MF", rating: 84, nat: "Camerún", no: 20, min: 76, g: 1, a: 1, off: 6, def: 17 },
  "Ugarte Ribeiro, Manuel": { name: "Manuel Ugarte", pos: "MF", rating: 84, nat: "Uruguay", no: 25, min: 74, g: 0, a: 1, off: 4, def: 18 },
  "Tielemans, Youri Marion A.": { name: "Youri Tielemans", pos: "MF", rating: 84, nat: "Bélgica", no: 21, min: 70, g: 2, a: 3, off: 14, def: 11 },
  "Diallo, Amad": { name: "Amad Diallo", pos: "FW", rating: 82, nat: "Costa de Marfil", no: 16, min: 62, g: 2, a: 3, off: 15, def: 3 },
  "Zirkzee, Joshua Orobosa": { name: "Joshua Zirkzee", pos: "FW", rating: 82, nat: "Países Bajos", no: 14, min: 55, g: 2, a: 2, off: 14, def: 2 },
  "Dalot Teixeira, Jose Diogo": { name: "Diogo Dalot", pos: "DF", rating: 84, nat: "Portugal", no: 20, min: 82, g: 1, a: 2, off: 7, def: 15 },
  "Martinez, Lisandro": { name: "Lisandro Martínez", pos: "DF", rating: 86, nat: "Argentina", no: 6, min: 82, g: 0, a: 1, off: 3, def: 20 },
  "Mazraoui, Noussair": { name: "Noussair Mazraoui", pos: "DF", rating: 83, nat: "Marruecos", no: 3, min: 75, g: 0, a: 2, off: 6, def: 14 },
  "Dorgu, Patrick Chinazaekpere": { name: "Patrick Dorgu", pos: "DF", rating: 81, nat: "Dinamarca", no: 13, min: 55, g: 1, a: 1, off: 6, def: 13 },
  "Maguire, Harry Jacob": { name: "Harry Maguire", pos: "DF", rating: 80, nat: "Inglaterra", no: 5, min: 45, g: 1, a: 0, off: 3, def: 14 },
  "Shaw, Luke Paul Hoare": { name: "Luke Shaw", pos: "DF", rating: 81, nat: "Inglaterra", no: 23, min: 50, g: 0, a: 1, off: 4, def: 13 },
  "Nascimento dos Santos, Andrey": { name: "Andrey Santos", pos: "MF", rating: 80, nat: "Brasil", no: 18, min: 40, g: 1, a: 1, off: 7, def: 9 },
  "Lammens, Senne": { name: "Senne Lammens", pos: "GK", rating: 80, nat: "Bélgica", no: 1, min: 75, g: 0, a: 0, off: 0, def: 16 },
  "Heaton, Thomas David": { name: "Tom Heaton", pos: "GK", rating: 75, nat: "Inglaterra", no: 22, min: 0, g: 0, a: 0, off: 0, def: 7 },
  "Darlow, Karl": { name: "Karl Darlow", pos: "GK", rating: 76, nat: "Inglaterra", no: 26, min: 10, g: 0, a: 0, off: 0, def: 8 },
  "Mee, Dermot William": { name: "Dermot Mee", pos: "GK", rating: 72, nat: "Irlanda del Norte", no: 40, min: 0, g: 0, a: 0, off: 0, def: 5 },

  // Tottenham Hotspur
  "Simons, Xavi Quentin Shay": { name: "Xavi Simons", pos: "MF", rating: 87, nat: "Países Bajos", no: 7, min: 82, g: 4, a: 5, off: 25, def: 5 },
  "Kudus, Mohammed": { name: "Mohammed Kudus", pos: "MF", rating: 86, nat: "Ghana", no: 14, min: 80, g: 4, a: 3, off: 21, def: 5 },
  "Solanke-Mitchell, Dominic Ayodele": { name: "Dominic Solanke", pos: "FW", rating: 85, nat: "Inglaterra", no: 19, min: 82, g: 5, a: 1, off: 23, def: 1 },
  "Kulusevski, Dejan": { name: "Dejan Kulusevski", pos: "MF", rating: 85, nat: "Suecia", no: 21, min: 80, g: 2, a: 4, off: 18, def: 6 },
  "Maddison, James": { name: "James Maddison", pos: "MF", rating: 85, nat: "Inglaterra", no: 10, min: 78, g: 3, a: 4, off: 20, def: 4 },
  "Marmoush, Omar Khaled": { name: "Omar Marmoush", pos: "FW", rating: 85, nat: "Egipto", no: 9, min: 72, g: 5, a: 2, off: 22, def: 2 },
  "Tonali, Sandro": { name: "Sandro Tonali", pos: "MF", rating: 86, nat: "Italia", no: 8, min: 82, g: 1, a: 2, off: 10, def: 18 },
  "Van De Ven, Micky": { name: "Micky van de Ven", pos: "DF", rating: 86, nat: "Países Bajos", no: 37, min: 85, g: 1, a: 0, off: 3, def: 21 },
  "Porro Sauceda, Pedro Antonio": { name: "Pedro Porro", pos: "DF", rating: 84, nat: "España", no: 23, min: 84, g: 1, a: 4, off: 12, def: 14 },
  "Robertson, Andrew": { name: "Andy Robertson", pos: "DF", rating: 83, nat: "Escocia", no: 26, min: 65, g: 0, a: 2, off: 6, def: 14 },
  "Senesi Baron, Marcos Nicolas": { name: "Marcos Senesi", pos: "DF", rating: 82, nat: "Argentina", no: 4, min: 65, g: 1, a: 0, off: 2, def: 15 },
  "van Hecke, Jan-Paul": { name: "Jan Paul van Hecke", pos: "DF", rating: 82, nat: "Países Bajos", no: 5, min: 60, g: 0, a: 0, off: 1, def: 15 },
  "Udogie, Iyenoma Destiny": { name: "Destiny Udogie", pos: "DF", rating: 83, nat: "Italia", no: 13, min: 72, g: 1, a: 2, off: 7, def: 14 },
  "Davies, Benjamin Thomas": { name: "Ben Davies", pos: "DF", rating: 79, nat: "Gales", no: 33, min: 35, g: 0, a: 0, off: 1, def: 10 },
  "Adarabioyo, Abdul-Nasir Oluwatosin": { name: "Tosin Adarabioyo", pos: "DF", rating: 80, nat: "Inglaterra", no: 24, min: 45, g: 0, a: 0, off: 1, def: 12 },
  "Gallagher, Conor": { name: "Conor Gallagher", pos: "MF", rating: 83, nat: "Inglaterra", no: 22, min: 70, g: 2, a: 1, off: 10, def: 12 },
  "Bentancur, Rodrigo": { name: "Rodrigo Bentancur", pos: "MF", rating: 83, nat: "Uruguay", no: 30, min: 65, g: 1, a: 1, off: 8, def: 12 },
  "Moreira De Oliveira, Savio": { name: "Sávio", pos: "FW", rating: 84, nat: "Brasil", no: 11, min: 65, g: 2, a: 3, off: 16, def: 2 },
  "Mudryk, Mykhailo": { name: "Mykhailo Mudryk", pos: "FW", rating: 80, nat: "Ucrania", no: 15, min: 45, g: 1, a: 1, off: 12, def: 1 },
  "Odobert, Wilson Serge Eric": { name: "Wilson Odobert", pos: "FW", rating: 79, nat: "Francia", no: 28, min: 40, g: 1, a: 1, off: 11, def: 1 },
  "Espanha Fernandes, Mateus Goncalo": { name: "Mateus Fernandes", pos: "MF", rating: 80, nat: "Portugal", no: 18, min: 40, g: 1, a: 1, off: 7, def: 7 },
  "Dubravka, Martin": { name: "Martin Dúbravka", pos: "GK", rating: 79, nat: "Eslovaquia", no: 1, min: 30, g: 0, a: 0, off: 0, def: 12 },
  "Kinsky, Antonin": { name: "Antonín Kinský", pos: "GK", rating: 81, nat: "República Checa", no: 12, min: 60, g: 0, a: 0, off: 0, def: 15 },
  "Austin, Brandon Anthony": { name: "Brandon Austin", pos: "GK", rating: 74, nat: "Inglaterra", no: 40, min: 0, g: 0, a: 0, off: 0, def: 6 },
  "Knightbridge, Jacob Christopher": { name: "Jacob Knightbridge", pos: "GK", rating: 72, nat: "Inglaterra", no: 41, min: 0, g: 0, a: 0, off: 0, def: 5 }
};

console.log("Registered custom overrides:", Object.keys(KNOWN_NAMES).length);
