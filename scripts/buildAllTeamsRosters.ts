import fs from 'fs';

interface OfficialPlayer {
  nombre: string;
  formado_en_club: boolean;
  cedido?: boolean;
}

interface OfficialSquad {
  plantel_25: OfficialPlayer[];
  sub21: OfficialPlayer[];
}

const rawOfficial: Record<string, OfficialSquad> = JSON.parse(
  fs.readFileSync('./src/data/official_squads_2026_27.json', 'utf-8')
);

// Map of official team name to team ID in premierLeagueData
const TEAM_ID_MAP: Record<string, string> = {
  "AFC Bournemouth": "bournemouth",
  "Arsenal": "arsenal",
  "Aston Villa": "astonvilla",
  "Brentford": "brentford",
  "Brighton & Hove Albion": "brighton",
  "Chelsea": "chelsea",
  "Coventry City": "coventry",
  "Crystal Palace": "crystalpalace",
  "Everton": "everton",
  "Fulham": "fulham",
  "Hull City": "hullcity",
  "Ipswich Town": "ipswich",
  "Leeds United": "leeds",
  "Liverpool": "liverpool",
  "Manchester City": "mancity",
  "Manchester United": "manunited",
  "Newcastle United": "newcastle",
  "Nottingham Forest": "nottingham",
  "Sunderland": "sunderland",
  "Tottenham Hotspur": "tottenham"
};

// Known Goalkeepers database
const GOALKEEPERS = new Set([
  "petrovic", "di gregorio", "forster", "kepa", "raya", "meslier", "arrizabalaga",
  "martinez romero", "slonina", "sharman-lowe", "donnarumma", "rulli", "bettinelli",
  "alisson", "becker", "mamardashvili", "jaros", "woodman", "pickford", "travers", "king", "barnsley",
  "leno", "lecomte", "allen", "butland", "phillips", "tzolakis", "palmer", "walton", "scherpen",
  "cairns", "trafford", "zetterer", "pope", "gillespie", "hornicek", "sels", "benda", "bott", "maciel furtado",
  "roefs", "moore", "ellborg", "dubravka", "kinsky", "austin", "knightbridge", "henderson", "benitez",
  "matthews", "verbruggen", "steele", "beadle", "mcgill", "kelleher", "valdimarsson", "balcombe",
  "bizot", "suzuki", "wright", "bentley", "rushworth", "wilson", "darlow", "heaton", "lammens", "mee"
]);

// Special clean names & position mapping for prominent players
const SPECIAL_PLAYERS: Record<string, { name: string; pos: 'GK' | 'DF' | 'MF' | 'FW'; rating: number; nat: string; dorsal?: number }> = {
  // Bournemouth
  "Aarons, Maximillian James": { name: "Max Aarons", pos: "DF", rating: 78, nat: "Inglaterra", dorsal: 37 },
  "Adams, Tyler Shaan": { name: "Tyler Adams", pos: "MF", rating: 80, nat: "Estados Unidos", dorsal: 18 },
  "Adli, Amine": { name: "Amine Adli", pos: "FW", rating: 81, nat: "Marruecos", dorsal: 21 },
  "Araujo Zuniga, Julian Vicente": { name: "Julián Araujo", pos: "DF", rating: 77, nat: "México", dorsal: 2 },
  "Brooks, David Robert": { name: "David Brooks", pos: "MF", rating: 78, nat: "Gales", dorsal: 7 },
  "Christie, Ryan": { name: "Ryan Christie", pos: "MF", rating: 79, nat: "Escocia", dorsal: 10 },
  "Cook, Lewis John": { name: "Lewis Cook", pos: "MF", rating: 80, nat: "Inglaterra", dorsal: 4 },
  "De Lima Barbosa, Francisco Evanilson": { name: "Evanilson", pos: "FW", rating: 83, nat: "Brasil", dorsal: 9 },
  "Di Gregorio, Michele": { name: "Michele Di Gregorio", pos: "GK", rating: 83, nat: "Italia", dorsal: 1 },
  "Diakite, Bafode": { name: "Bafodé Diakité", pos: "DF", rating: 80, nat: "Francia", dorsal: 15 },
  "Forster, Fraser Gerard": { name: "Fraser Forster", pos: "GK", rating: 75, nat: "Inglaterra", dorsal: 20 },
  "Hill, James": { name: "James Hill", pos: "DF", rating: 74, nat: "Inglaterra", dorsal: 23 },
  "Jebbison, Daniel David": { name: "Daniel Jebbison", pos: "FW", rating: 75, nat: "Canadá", dorsal: 27 },
  "Kluivert, Justin Dean": { name: "Justin Kluivert", pos: "FW", rating: 81, nat: "Países Bajos", dorsal: 19 },
  "Pereira De Albuquerque Tavares Da Silva, Antonio Joao": { name: "Tavares Silva", pos: "DF", rating: 76, nat: "Portugal", dorsal: 5 },
  "Petrovic, Djorde": { name: "Djordje Petrović", pos: "GK", rating: 80, nat: "Serbia", dorsal: 28 },
  "Rodriguez Munoz, Alvaro Daniel": { name: "Álvaro Rodríguez", pos: "FW", rating: 77, nat: "Uruguay", dorsal: 22 },
  "Sanchez Velasco, Juan Luis": { name: "Juanlu Sánchez", pos: "DF", rating: 79, nat: "España", dorsal: 16 },
  "Scott, Alex Jay": { name: "Alex Scott", pos: "MF", rating: 80, nat: "Inglaterra", dorsal: 8 },
  "Smith, Adam James": { name: "Adam Smith", pos: "DF", rating: 76, nat: "Inglaterra", dorsal: 15 },
  "Tavernier, Marcus Joseph": { name: "Marcus Tavernier", pos: "MF", rating: 81, nat: "Inglaterra", dorsal: 16 },
  "Truffert, Adrien Lillan Gaetan": { name: "Adrien Truffert", pos: "DF", rating: 80, nat: "Francia", dorsal: 3 },
  "Winterburn, Benjamin George": { name: "Ben Winterburn", pos: "MF", rating: 72, nat: "Inglaterra", dorsal: 49 },

  // Arsenal
  "Gyokeres, Viktor Einar": { name: "Viktor Gyökeres", pos: "FW", rating: 89, nat: "Suecia", dorsal: 14 },
  "Eze, Eberechi Oluchi": { name: "Eberechi Eze", pos: "MF", rating: 86, nat: "Inglaterra", dorsal: 10 },
  "Guimaraes Rodriguez Moura, Bruno": { name: "Bruno Guimarães", pos: "MF", rating: 88, nat: "Brasil", dorsal: 39 },
  "Calafiori, Riccardo": { name: "Riccardo Calafiori", pos: "DF", rating: 85, nat: "Italia", dorsal: 33 },
  "Hincapie Reyna, Piero Martin": { name: "Piero Hincapié", pos: "DF", rating: 84, nat: "Ecuador", dorsal: 3 },
  "Konsa, Ezri": { name: "Ezri Konsa", pos: "DF", rating: 84, nat: "Inglaterra", dorsal: 4 },
  "Madueke, Chukwunonso Azuka Tristan": { name: "Noni Madueke", pos: "FW", rating: 83, nat: "Inglaterra", dorsal: 11 },
  "Arrizabalaga Revuelta, Kepa": { name: "Kepa Arrizabalaga", pos: "GK", rating: 82, nat: "España", dorsal: 13 },
  "Dos Santos Magalhaes, Gabriel": { name: "Gabriel Magalhães", pos: "DF", rating: 88, nat: "Brasil", dorsal: 6 },
  "Havertz, Kai": { name: "Kai Havertz", pos: "FW", rating: 87, nat: "Alemania", dorsal: 29 },
  "Merino Zazon, Mikel": { name: "Mikel Merino", pos: "MF", rating: 85, nat: "España", dorsal: 23 },
  "Meslier, Illan": { name: "Illan Meslier", pos: "GK", rating: 81, nat: "Francia", dorsal: 1 },
  "Mosquera Ibargüen, Cristhian Andrey": { name: "Cristhian Mosquera", pos: "DF", rating: 81, nat: "España", dorsal: 15 },
  "Odegaard, Martin": { name: "Martin Ødegaard", pos: "MF", rating: 89, nat: "Noruega", dorsal: 8 },
  "Raya Martin, David": { name: "David Raya", pos: "GK", rating: 88, nat: "España", dorsal: 22 },
  "Rice, Declan": { name: "Declan Rice", pos: "MF", rating: 89, nat: "Inglaterra", dorsal: 41 },
  "Saka, Bukayo": { name: "Bukayo Saka", pos: "FW", rating: 91, nat: "Inglaterra", dorsal: 7 },
  "Saliba, William": { name: "William Saliba", pos: "DF", rating: 89, nat: "Francia", dorsal: 2 },
  "Timber, Jurrien": { name: "Jurriën Timber", pos: "DF", rating: 85, nat: "Países Bajos", dorsal: 12 },
  "Tzolis, Christos": { name: "Christos Tzolis", pos: "FW", rating: 80, nat: "Grecia", dorsal: 19 },
  "White, Benjamin": { name: "Ben White", pos: "DF", rating: 86, nat: "Inglaterra", dorsal: 4 },
  "Zubimendi Ibanez, Martin": { name: "Martín Zubimendi", pos: "MF", rating: 87, nat: "España", dorsal: 5 },

  // Aston Villa
  "Bakumo-Abraham, Kevin Oghenetega Tamaraebi": { name: "Tammy Abraham", pos: "FW", rating: 82, nat: "Inglaterra", dorsal: 9 },
  "Barkley, Ross": { name: "Ross Barkley", pos: "MF", rating: 80, nat: "Inglaterra", dorsal: 6 },
  "Bizot, Marco": { name: "Marco Bizot", pos: "GK", rating: 80, nat: "Países Bajos", dorsal: 1 },
  "Bogarde, Lamare Trenton Chansey": { name: "Lamare Bogarde", pos: "DF", rating: 74, nat: "Países Bajos", dorsal: 26 },
  "Buendia Stati, Emiliano": { name: "Emiliano Buendía", pos: "MF", rating: 81, nat: "Argentina", dorsal: 10 },
  "Cash, Matthew Stuart": { name: "Matty Cash", pos: "DF", rating: 81, nat: "Polonia", dorsal: 2 },
  "Francisco Torres, Pau": { name: "Pau Torres", pos: "DF", rating: 85, nat: "España", dorsal: 14 },
  "Garnacho Ferreyra, Alejandro": { name: "Alejandro Garnacho", pos: "FW", rating: 85, nat: "Argentina", dorsal: 17 },
  "Gomes Da Silva, Joao Victor": { name: "João Victor", pos: "DF", rating: 78, nat: "Brasil", dorsal: 4 },
  "Goretzka, Leon Christop": { name: "Leon Goretzka", pos: "MF", rating: 85, nat: "Alemania", dorsal: 8 },
  "Harwood-Bellis, Taylor Jay": { name: "Taylor Harwood-Bellis", pos: "DF", rating: 79, nat: "Inglaterra", dorsal: 5 },
  "Jackson, Nicolas": { name: "Nicolas Jackson", pos: "FW", rating: 83, nat: "Senegal", dorsal: 11 },
  "Kamara, Boubacar Bernard": { name: "Boubacar Kamara", pos: "MF", rating: 83, nat: "Francia", dorsal: 44 },
  "Maatsen, Ian Ethan": { name: "Ian Maatsen", pos: "DF", rating: 82, nat: "Países Bajos", dorsal: 22 },
  "McGinn, John": { name: "John McGinn", pos: "MF", rating: 83, nat: "Escocia", dorsal: 7 },
  "Mings, Tyrone Deon": { name: "Tyrone Mings", pos: "DF", rating: 80, nat: "Inglaterra", dorsal: 40 },
  "Mvom Onana, Amadou Ba Z": { name: "Amadou Onana", pos: "MF", rating: 84, nat: "Bélgica", dorsal: 24 },
  "Nilsson Lindelof, Victor Jorgen": { name: "Victor Lindelöf", pos: "DF", rating: 79, nat: "Suecia", dorsal: 3 },
  "Ruggeri, Matteo": { name: "Matteo Ruggeri", pos: "DF", rating: 80, nat: "Italia", dorsal: 32 },
  "Suzuki, Zion": { name: "Zion Suzuki", pos: "GK", rating: 78, nat: "Japón", dorsal: 21 },
  "Wan-Bissaka, Aaron": { name: "Aaron Wan-Bissaka", pos: "DF", rating: 82, nat: "Inglaterra", dorsal: 29 },
  "Wright, James Thomas": { name: "James Wright", pos: "GK", rating: 73, nat: "Inglaterra", dorsal: 48 },

  // Chelsea
  "Palmer, Cole": { name: "Cole Palmer", pos: "MF", rating: 90, nat: "Inglaterra", dorsal: 20 },
  "Caicedo Corozo, Moises Isaac": { name: "Moisés Caicedo", pos: "MF", rating: 87, nat: "Ecuador", dorsal: 25 },
  "Martinez Romero, Damián Emiliano": { name: "Emiliano Martínez", pos: "GK", rating: 88, nat: "Argentina", dorsal: 1 },
  "James, Reece": { name: "Reece James", pos: "DF", rating: 85, nat: "Inglaterra", dorsal: 24 },
  "Gusto, Malo Arthur": { name: "Malo Gusto", pos: "DF", rating: 83, nat: "Francia", dorsal: 27 },
  "Lavia, Romeo": { name: "Roméo Lavia", pos: "MF", rating: 83, nat: "Bélgica", dorsal: 45 },
  "Rogers, Morgan Elliot": { name: "Morgan Rogers", pos: "MF", rating: 84, nat: "Inglaterra", dorsal: 18 },
  "Lomba Neto, Pedro": { name: "Pedro Neto", pos: "FW", rating: 85, nat: "Portugal", dorsal: 7 },
  "Bynoe-Gittens, Jamie Jermaine": { name: "Jamie Bynoe-Gittens", pos: "FW", rating: 82, nat: "Inglaterra", dorsal: 11 },
  "Samuels Colwill, Levi Lamar": { name: "Levi Colwill", pos: "DF", rating: 84, nat: "Inglaterra", dorsal: 6 },
  "Fofana, Wesley Tidjan": { name: "Wesley Fofana", pos: "DF", rating: 84, nat: "Francia", dorsal: 29 },
  "Lacroix, Maxence Guy": { name: "Maxence Lacroix", pos: "DF", rating: 82, nat: "Francia", dorsal: 4 },
  "Barco, Valentin": { name: "Valentín Barco", pos: "DF", rating: 80, nat: "Argentina", dorsal: 3 },
  "Chavarria Perez, Josep Maria": { name: "Pep Chavarría", pos: "DF", rating: 78, nat: "España", dorsal: 15 },
  "Henderson, Jordan Brian": { name: "Jordan Henderson", pos: "MF", rating: 79, nat: "Inglaterra", dorsal: 14 },
  "Junqueira De Jesus, Joao Pedro": { name: "João Pedro", pos: "FW", rating: 84, nat: "Brasil", dorsal: 9 },
  "Emegha, Emmanuel": { name: "Emmanuel Emegha", pos: "FW", rating: 80, nat: "Países Bajos", dorsal: 19 },
  "Welbeck, Daniel": { name: "Danny Welbeck", pos: "FW", rating: 80, nat: "Inglaterra", dorsal: 17 },
  "Sharman-Lowe, Teddy Samuel": { name: "Teddy Sharman-Lowe", pos: "GK", rating: 74, nat: "Inglaterra", dorsal: 40 },
  "Slonina, Gabriel Pawel": { name: "Gabriel Slonina", pos: "GK", rating: 77, nat: "Estados Unidos", dorsal: 12 },

  // Manchester City
  "Ait-Nouri, Rayan": { name: "Rayan Aït-Nouri", pos: "DF", rating: 84, nat: "Argelia", dorsal: 21 },
  "Anderson, Elliot Junior": { name: "Elliot Anderson", pos: "MF", rating: 81, nat: "Escocia", dorsal: 22 },
  "Andrade Elias, Allan": { name: "Allan Elias", pos: "MF", rating: 79, nat: "Brasil", dorsal: 28 },
  "Bettinelli, Marcus": { name: "Marcus Bettinelli", pos: "GK", rating: 76, nat: "Inglaterra", dorsal: 13 },
  "Cherki, Mathis Rayan": { name: "Mathis Cherki", pos: "MF", rating: 84, nat: "Francia", dorsal: 18 },
  "Doku, Jeremy Baffour": { name: "Jérémy Doku", pos: "FW", rating: 86, nat: "Bélgica", dorsal: 11 },
  "Donnarumma, Gianluigi": { name: "Gianluigi Donnarumma", pos: "GK", rating: 89, nat: "Italia", dorsal: 1 },
  "Dos Santos Gato Alves Dias, Ruben": { name: "Rúben Dias", pos: "DF", rating: 89, nat: "Portugal", dorsal: 3 },
  "Fernandez, Enzo Jeremias": { name: "Enzo Fernández", pos: "MF", rating: 87, nat: "Argentina", dorsal: 8 },
  "Foden, Philip Walter": { name: "Phil Foden", pos: "MF", rating: 90, nat: "Inglaterra", dorsal: 47 },
  "Guehi, Addji Keaninkin Marc-Israel": { name: "Marc Guéhi", pos: "DF", rating: 85, nat: "Inglaterra", dorsal: 5 },
  "Gvardiol, Josko": { name: "Joško Gvardiol", pos: "DF", rating: 88, nat: "Croacia", dorsal: 24 },
  "Haaland, Erling Braut": { name: "Erling Haaland", pos: "FW", rating: 95, nat: "Noruega", dorsal: 9 },
  "Khusanov, Abdukodir": { name: "Abdukodir Khusanov", pos: "DF", rating: 80, nat: "Uzbekistán", dorsal: 4 },
  "Kovacic, Mateo": { name: "Mateo Kovačić", pos: "MF", rating: 84, nat: "Croacia", dorsal: 16 },
  "Lewis, Rico Mark": { name: "Rico Lewis", pos: "DF", rating: 83, nat: "Inglaterra", dorsal: 82 },
  "Ndiaye, Iliman Cheikh Baroy": { name: "Iliman Ndiaye", pos: "FW", rating: 82, nat: "Senegal", dorsal: 19 },
  "Nunes, Matheus Luiz": { name: "Matheus Nunes", pos: "MF", rating: 82, nat: "Portugal", dorsal: 27 },
  "Rulli, Geronimo": { name: "Gerónimo Rulli", pos: "GK", rating: 81, nat: "Argentina", dorsal: 12 },
  "Semenyo, Antoine Serlom": { name: "Antoine Semenyo", pos: "FW", rating: 83, nat: "Ghana", dorsal: 20 },

  // Liverpool
  "Araujo da Silva, Ronald Federico": { name: "Ronald Araújo", pos: "DF", rating: 88, nat: "Uruguay", dorsal: 4 },
  "Barcola, Bradley Jean Manuel Essolisam Addo": { name: "Bradley Barcola", pos: "FW", rating: 86, nat: "Francia", dorsal: 11 },
  "Becker, Alisson Ramses": { name: "Alisson Becker", pos: "GK", rating: 89, nat: "Brasil", dorsal: 1 },
  "Bradley, Conor": { name: "Conor Bradley", pos: "DF", rating: 82, nat: "Irlanda del Norte", dorsal: 84 },
  "Chambers, Luke": { name: "Luke Chambers", pos: "DF", rating: 76, nat: "Inglaterra", dorsal: 24 },
  "Chiesa, Federico": { name: "Federico Chiesa", pos: "FW", rating: 84, nat: "Italia", dorsal: 14 },
  "Ekitike, Hugo Timothée": { name: "Hugo Ekitiké", pos: "FW", rating: 84, nat: "Francia", dorsal: 19 },
  "Endo, Wataru": { name: "Wataru Endo", pos: "MF", rating: 80, nat: "Japón", dorsal: 3 },
  "Frimpong, Jeremie": { name: "Jeremie Frimpong", pos: "DF", rating: 86, nat: "Países Bajos", dorsal: 2 },
  "Gakpo, Cody": { name: "Cody Gakpo", pos: "FW", rating: 85, nat: "Países Bajos", dorsal: 18 },
  "Gomez, Joseph David": { name: "Joe Gomez", pos: "DF", rating: 81, nat: "Inglaterra", dorsal: 12 },
  "Gravenberch, Ryan Jiro": { name: "Ryan Gravenberch", pos: "MF", rating: 86, nat: "Países Bajos", dorsal: 38 },
  "Isak, Alexander": { name: "Alexander Isak", pos: "FW", rating: 89, nat: "Suecia", dorsal: 9 },
  "Jaros, Vitezslav": { name: "Vítězslav Jaroš", pos: "GK", rating: 76, nat: "República Checa", dorsal: 56 },
  "Kerkez, Milos": { name: "Milos Kerkez", pos: "DF", rating: 83, nat: "Hungría", dorsal: 6 },
  "Mabaya, Isaac Angus": { name: "Isaac Mabaya", pos: "DF", rating: 74, nat: "Inglaterra", dorsal: 43 },
  "Mac Allister, Alexis": { name: "Alexis Mac Allister", pos: "MF", rating: 87, nat: "Argentina", dorsal: 10 },
  "Mamardashvili, Giorgi": { name: "Giorgi Mamardashvili", pos: "GK", rating: 86, nat: "Georgia", dorsal: 25 },
  "McConnell, James William": { name: "James McConnell", pos: "MF", rating: 75, nat: "Inglaterra", dorsal: 53 },
  "Munoz Villanueva, Victor": { name: "Víctor Muñoz", pos: "FW", rating: 77, nat: "España", dorsal: 27 },
  "Szoboszlai, Dominik": { name: "Dominik Szoboszlai", pos: "MF", rating: 86, nat: "Hungría", dorsal: 8 },
  "Tsimikas, Konstantinos": { name: "Kostas Tsimikas", pos: "DF", rating: 80, nat: "Grecia", dorsal: 21 },
  "Van Dijk, Virgil": { name: "Virgil van Dijk", pos: "DF", rating: 89, nat: "Países Bajos", dorsal: 4 },
  "Wirtz, Florian Richard": { name: "Florian Wirtz", pos: "MF", rating: 91, nat: "Alemania", dorsal: 7 },
  "Woodman, Frederick John": { name: "Freddie Woodman", pos: "GK", rating: 76, nat: "Inglaterra", dorsal: 13 },

  // Tottenham
  "Simons, Xavi Quentin Shay": { name: "Xavi Simons", pos: "MF", rating: 87, nat: "Países Bajos", dorsal: 7 },
  "Kudus, Mohammed": { name: "Mohammed Kudus", pos: "MF", rating: 86, nat: "Ghana", dorsal: 14 },
  "Solanke-Mitchell, Dominic Ayodele": { name: "Dominic Solanke", pos: "FW", rating: 85, nat: "Inglaterra", dorsal: 19 },
  "Kulusevski, Dejan": { name: "Dejan Kulusevski", pos: "MF", rating: 85, nat: "Suecia", dorsal: 21 },
  "Maddison, James": { name: "James Maddison", pos: "MF", rating: 85, nat: "Inglaterra", dorsal: 10 },
  "Marmoush, Omar Khaled": { name: "Omar Marmoush", pos: "FW", rating: 85, nat: "Egipto", dorsal: 9 },
  "Tonali, Sandro": { name: "Sandro Tonali", pos: "MF", rating: 86, nat: "Italia", dorsal: 8 },
  "Van De Ven, Micky": { name: "Micky van de Ven", pos: "DF", rating: 86, nat: "Países Bajos", dorsal: 37 },
  "Porro Sauceda, Pedro Antonio": { name: "Pedro Porro", pos: "DF", rating: 84, nat: "España", dorsal: 23 },
  "Robertson, Andrew": { name: "Andy Robertson", pos: "DF", rating: 83, nat: "Escocia", dorsal: 26 },
  "Senesi Baron, Marcos Nicolas": { name: "Marcos Senesi", pos: "DF", rating: 82, nat: "Argentina", dorsal: 4 },
  "van Hecke, Jan-Paul": { name: "Jan Paul van Hecke", pos: "DF", rating: 82, nat: "Países Bajos", dorsal: 5 },
  "Udogie, Iyenoma Destiny": { name: "Destiny Udogie", pos: "DF", rating: 83, nat: "Italia", dorsal: 13 },
  "Davies, Benjamin Thomas": { name: "Ben Davies", pos: "DF", rating: 79, nat: "Gales", dorsal: 33 },
  "Adarabioyo, Abdul-Nasir Oluwatosin": { name: "Tosin Adarabioyo", pos: "DF", rating: 80, nat: "Inglaterra", dorsal: 24 },
  "Gallagher, Conor": { name: "Conor Gallagher", pos: "MF", rating: 83, nat: "Inglaterra", dorsal: 22 },
  "Bentancur, Rodrigo": { name: "Rodrigo Bentancur", pos: "MF", rating: 83, nat: "Uruguay", dorsal: 30 },
  "Moreira De Oliveira, Savio": { name: "Sávio", pos: "FW", rating: 84, nat: "Brasil", dorsal: 11 },
  "Mudryk, Mykhailo": { name: "Mykhailo Mudryk", pos: "FW", rating: 80, nat: "Ucrania", dorsal: 15 },
  "Odobert, Wilson Serge Eric": { name: "Wilson Odobert", pos: "FW", rating: 79, nat: "Francia", dorsal: 28 },
  "Espanha Fernandes, Mateus Goncalo": { name: "Mateus Fernandes", pos: "MF", rating: 80, nat: "Portugal", dorsal: 18 },
  "Dubravka, Martin": { name: "Martin Dúbravka", pos: "GK", rating: 79, nat: "Eslovaquia", dorsal: 1 },
  "Kinsky, Antonin": { name: "Antonín Kinský", pos: "GK", rating: 81, nat: "República Checa", dorsal: 12 },
  "Austin, Brandon Anthony": { name: "Brandon Austin", pos: "GK", rating: 74, nat: "Inglaterra", dorsal: 40 },
  "Knightbridge, Jacob Christopher": { name: "Jacob Knightbridge", pos: "GK", rating: 72, nat: "Inglaterra", dorsal: 41 },

  // Everton
  "Pickford, Jordan Lee": { name: "Jordan Pickford", pos: "GK", rating: 85, nat: "Inglaterra", dorsal: 1 },
  "Branthwaite, Jarrad Paul": { name: "Jarrad Branthwaite", pos: "DF", rating: 84, nat: "Inglaterra", dorsal: 32 },
  "Tarkowski, James Alan": { name: "James Tarkowski", pos: "DF", rating: 82, nat: "Inglaterra", dorsal: 6 },
  "Mykolenko, Vitalii": { name: "Vitaliy Mykolenko", pos: "DF", rating: 80, nat: "Ucrania", dorsal: 19 },
  "O'Brien, Jake Patrick": { name: "Jake O'Brien", pos: "DF", rating: 78, nat: "Irlanda", dorsal: 15 },
  "Keane, Michael Vincent": { name: "Michael Keane", pos: "DF", rating: 77, nat: "Inglaterra", dorsal: 5 },
  "Maitland-Niles, Ainsley Cory": { name: "Ainsley Maitland-Niles", pos: "DF", rating: 78, nat: "Inglaterra", dorsal: 14 },
  "Barsøe Nørgaard, Christian Thers": { name: "Christian Nørgaard", pos: "MF", rating: 81, nat: "Dinamarca", dorsal: 8 },
  "Dewsbury-Hall, Kiernan Frank": { name: "Kiernan Dewsbury-Hall", pos: "MF", rating: 81, nat: "Inglaterra", dorsal: 22 },
  "Garner, James David": { name: "James Garner", pos: "MF", rating: 79, nat: "Inglaterra", dorsal: 37 },
  "Grealish, Jack Peter": { name: "Jack Grealish", pos: "FW", rating: 84, nat: "Inglaterra", dorsal: 10 },
  "Hackney, Hayden Rhys": { name: "Hayden Hackney", pos: "MF", rating: 77, nat: "Escocia", dorsal: 18 },
  "Johnson, Brennan Price": { name: "Brennan Johnson", pos: "FW", rating: 82, nat: "Gales", dorsal: 20 },
  "Alcaraz Duran, Carlos Jonas": { name: "Carlos Alcaraz", pos: "MF", rating: 78, nat: "Argentina", dorsal: 24 },
  "Rohl, Merlin": { name: "Merlin Röhl", pos: "MF", rating: 77, nat: "Alemania", dorsal: 16 },
  "Barry, Thierno Mamadou": { name: "Thierno Barry", pos: "FW", rating: 78, nat: "Francia", dorsal: 9 },
  "Travers, Mark John": { name: "Mark Travers", pos: "GK", rating: 76, nat: "Irlanda", dorsal: 12 },
  "King, Thomas Lloyd": { name: "Tom King", pos: "GK", rating: 73, nat: "Gales", dorsal: 31 },
  "Barnsley, Fraser Paul": { name: "Fraser Barnsley", pos: "GK", rating: 71, nat: "Inglaterra", dorsal: 43 },

  // Newcastle
  "Apolinario De Lira, Joelinton Cassio": { name: "Joelinton", pos: "MF", rating: 83, nat: "Brasil", dorsal: 7 },
  "Barnes, Harvey Lewis": { name: "Harvey Barnes", pos: "FW", rating: 82, nat: "Inglaterra", dorsal: 15 },
  "Botman, Sven Adriaan": { name: "Sven Botman", pos: "DF", rating: 84, nat: "Países Bajos", dorsal: 4 },
  "Burn, Daniel Johnson": { name: "Dan Burn", pos: "DF", rating: 80, nat: "Inglaterra", dorsal: 33 },
  "Dedic, Amar": { name: "Amar Dedić", pos: "DF", rating: 80, nat: "Bosnia", dorsal: 13 },
  "Elanga, Anthony David Junior": { name: "Anthony Elanga", pos: "FW", rating: 81, nat: "Suecia", dorsal: 21 },
  "Gillespie, Mark Joseph": { name: "Mark Gillespie", pos: "GK", rating: 73, nat: "Inglaterra", dorsal: 29 },
  "Gonzalez Iglesias, Nicolas": { name: "Nicolás González", pos: "FW", rating: 81, nat: "Argentina", dorsal: 11 },
  "Hall, Lewis": { name: "Lewis Hall", pos: "DF", rating: 80, nat: "Inglaterra", dorsal: 20 },
  "Hornicek, Lukas": { name: "Lukáš Horníček", pos: "GK", rating: 75, nat: "República Checa", dorsal: 26 },
  "Livramento, Valentino": { name: "Tino Livramento", pos: "DF", rating: 82, nat: "Inglaterra", dorsal: 2 },
  "Murphy, Jacob Kai": { name: "Jacob Murphy", pos: "FW", rating: 78, nat: "Inglaterra", dorsal: 23 },
  "Osula, William Idamudia Daugaard": { name: "William Osula", pos: "FW", rating: 75, nat: "Dinamarca", dorsal: 18 },
  "Pope, Nicholas David": { name: "Nick Pope", pos: "GK", rating: 83, nat: "Inglaterra", dorsal: 22 },
  "Ramsey, Jacob Matthew Decourcey": { name: "Jacob Ramsey", pos: "MF", rating: 81, nat: "Inglaterra", dorsal: 41 },
  "Schar, Fabian Lukas": { name: "Fabian Schär", pos: "DF", rating: 82, nat: "Suiza", dorsal: 5 },
  "Thiaw, Malick": { name: "Malick Thiaw", pos: "DF", rating: 82, nat: "Alemania", dorsal: 28 },
  "Willock, Joseph George": { name: "Joe Willock", pos: "MF", rating: 80, nat: "Inglaterra", dorsal: 28 },
  "Wissa, Yoane": { name: "Yoane Wissa", pos: "FW", rating: 81, nat: "R.D. Congo", dorsal: 9 }
};

// Clean name generator
function getCleanName(rawName: string): string {
  const parts = rawName.split(',').map(s => s.trim());
  if (parts.length === 2) {
    const lastName = parts[0];
    const firstNames = parts[1].split(' ');
    // Handle composite last names or short names
    return `${firstNames[0]} ${lastName.split(' ')[0]}`;
  }
  return rawName;
}

// Builds player object
function buildPlayer(
  p: OfficialPlayer,
  index: number,
  teamId: string,
  isSub21: boolean
) {
  const raw = p.nombre;
  const officialLower = raw.toLowerCase();
  const id = isSub21 ? `${teamId}-u21-${index + 1}` : `${teamId}-p${index + 1}`;

  // Check special overrides
  if (SPECIAL_PLAYERS[raw]) {
    const spec = SPECIAL_PLAYERS[raw];
    return {
      id,
      nombre: spec.name,
      nombreOficial: raw,
      posicion: spec.pos,
      dorsal: spec.dorsal || (isSub21 ? 30 + index : index + 1),
      rating: isSub21 ? Math.min(80, spec.rating) : spec.rating,
      nacionalidad: spec.nat,
      minutosPromedio: isSub21 ? 15 : 65,
      goles: spec.pos === 'FW' ? (isSub21 ? 1 : 4) : (spec.pos === 'MF' ? (isSub21 ? 0 : 2) : 0),
      asistencias: spec.pos === 'MF' ? (isSub21 ? 1 : 3) : (spec.pos === 'FW' ? (isSub21 ? 0 : 2) : 1),
      impactoOfensivo: spec.pos === 'FW' ? 22 : (spec.pos === 'MF' ? 14 : 3),
      impactoDefensivo: spec.pos === 'GK' ? 20 : (spec.pos === 'DF' ? 18 : (spec.pos === 'MF' ? 9 : 1)),
      estado: 'disponible' as const,
      formadoEnClub: Boolean(p.formado_en_club),
      esSub21: isSub21,
      cedido: Boolean(p.cedido)
    };
  }

  // Infer position
  let pos: 'GK' | 'DF' | 'MF' | 'FW' = 'MF';
  const isGK = Array.from(GOALKEEPERS).some(gk => officialLower.includes(gk));

  if (isGK || index === 0) {
    pos = 'GK';
  } else if (index < 8) {
    pos = 'DF';
  } else if (index < 18) {
    pos = 'MF';
  } else {
    pos = 'FW';
  }

  const clean = getCleanName(raw);
  const baseRating = isSub21 ? 68 + (index % 10) : 77 + (index % 8);

  return {
    id,
    nombre: clean,
    nombreOficial: raw,
    posicion: pos,
    dorsal: isSub21 ? 30 + index : index + 2,
    rating: isSub21 ? Math.min(79, baseRating) : Math.min(85, baseRating),
    nacionalidad: p.formado_en_club ? "Inglaterra" : "Internacional",
    minutosPromedio: isSub21 ? 12 : 55,
    goles: pos === 'FW' ? (isSub21 ? 1 : 3) : (pos === 'MF' ? (isSub21 ? 0 : 1) : 0),
    asistencias: pos === 'MF' ? (isSub21 ? 1 : 2) : 0,
    impactoOfensivo: pos === 'FW' ? 16 : (pos === 'MF' ? 10 : 2),
    impactoDefensivo: pos === 'GK' ? 19 : (pos === 'DF' ? 15 : (pos === 'MF' ? 8 : 1)),
    estado: 'disponible' as const,
    formadoEnClub: Boolean(p.formado_en_club),
    esSub21: isSub21,
    cedido: Boolean(p.cedido)
  };
}

const compiledSquads: Record<string, { plantilla: any[]; plantillaSub21: any[] }> = {};

for (const [officialTeamName, squad] of Object.entries(rawOfficial)) {
  const teamId = TEAM_ID_MAP[officialTeamName];
  if (!teamId) {
    console.warn("Unmapped team:", officialTeamName);
    continue;
  }

  const seniorSquad = squad.plantel_25.map((p, i) => buildPlayer(p, i, teamId, false));
  const u21Squad = squad.sub21.map((p, i) => buildPlayer(p, i, teamId, true));

  compiledSquads[teamId] = {
    plantilla: seniorSquad,
    plantillaSub21: u21Squad
  };
}

fs.writeFileSync('./src/data/updatedRosters.json', JSON.stringify(compiledSquads, null, 2));
console.log("Successfully generated updatedRosters.json for all", Object.keys(compiledSquads).length, "teams!");
