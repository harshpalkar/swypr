import { CatalogMovie } from "../../types/movie";
import { CatalogSource } from "./catalog";

// Stand-in films for running without a TMDB key. Most popular first.
type Row = [title: string, year: number, director: string, genres: string, cast: string, description: string, runtime: number];

const rows: Row[] = [
  ["Inception", 2010, "Christopher Nolan", "Science Fiction,Thriller,Action", "Leonardo DiCaprio,Joseph Gordon-Levitt,Elliot Page", "Cobb steals secrets from people while they sleep. His last job could get him home to his children, if his team can go deep enough into one man's mind without losing track of what is real.", 148],
  ["The Dark Knight", 2008, "Christopher Nolan", "Action,Crime,Drama", "Christian Bale,Heath Ledger,Aaron Eckhart", "Batman, a police lieutenant and a new district attorney are close to breaking Gotham's mobs. Then the Joker arrives and sets out to show that anyone, including its heroes, can be corrupted.", 152],
  ["Interstellar", 2014, "Christopher Nolan", "Science Fiction,Drama,Adventure", "Matthew McConaughey,Anne Hathaway,Jessica Chastain", "Crops are failing and Earth is running out of time. A former pilot leaves his children to fly through a wormhole in search of a new home, knowing that years pass differently for them than for him.", 169],
  ["Parasite", 2019, "Bong Joon-ho", "Thriller,Comedy,Drama", "Song Kang-ho,Lee Sun-kyun,Cho Yeo-jeong", "A family with no steady work talks its way, one by one, into jobs in a wealthy household. The arrangement goes well until they find out they are not the only ones with something to hide.", 132],
  ["Spirited Away", 2001, "Hayao Miyazaki", "Animation,Fantasy,Family", "Rumi Hiiragi,Miyu Irino,Mari Natsuki", "On the way to a new home, ten-year-old Chihiro's family wanders into a world of spirits and her parents are turned into pigs. To free them she takes a job in a bathhouse run by a witch.", 125],
  ["The Matrix", 1999, "Lana Wachowski", "Science Fiction,Action", "Keanu Reeves,Laurence Fishburne,Carrie-Anne Moss", "A programmer who hacks at night learns that the world around him is a simulation built to keep people docile. He joins a small band of rebels and has to decide what he is willing to believe.", 136],
  ["Pulp Fiction", 1994, "Quentin Tarantino", "Crime,Thriller", "John Travolta,Samuel L. Jackson,Uma Thurman", "Two hitmen, a boxer, a mob boss's wife and a pair of diner robbers cross paths in Los Angeles. The stories are told out of order and keep running into each other.", 154],
  ["La La Land", 2016, "Damien Chazelle", "Romance,Music,Drama", "Ryan Gosling,Emma Stone,John Legend", "A jazz pianist and an aspiring actress fall in love in Los Angeles. As their careers start to move, each has to weigh what they want against staying together.", 128],
  ["Get Out", 2017, "Jordan Peele", "Horror,Thriller,Mystery", "Daniel Kaluuya,Allison Williams,Bradley Whitford", "Chris goes to meet his girlfriend's family for a weekend. Their eager welcome and the odd behaviour of the people around them turn into something far more dangerous.", 104],
  ["Mad Max: Fury Road", 2015, "George Miller", "Action,Adventure,Science Fiction", "Tom Hardy,Charlize Theron,Nicholas Hoult", "In a desert ruled by a warlord, a driver named Furiosa breaks away with the women he holds captive. A drifter called Max is pulled into a long chase across the wasteland.", 120],
  ["The Grand Budapest Hotel", 2014, "Wes Anderson", "Comedy,Drama", "Ralph Fiennes,Tony Revolori,Saoirse Ronan", "A devoted concierge inherits a priceless painting from a guest. He and his new lobby boy end up on the run from the family, the police and a changing Europe.", 99],
  ["Arrival", 2016, "Denis Villeneuve", "Science Fiction,Drama,Mystery", "Amy Adams,Jeremy Renner,Forest Whitaker", "Twelve spacecraft appear around the world. A linguist is brought in to learn the visitors' language before nervous governments decide to act, and it changes how she sees time.", 116],
  ["Coco", 2017, "Lee Unkrich", "Animation,Family,Music", "Anthony Gonzalez,Gael García Bernal,Benjamin Bratt", "Miguel wants to be a musician in a family that has banned music. On the Day of the Dead he crosses into the land of his ancestors to find out why.", 105],
  ["Whiplash", 2014, "Damien Chazelle", "Drama,Music", "Miles Teller,J.K. Simmons,Melissa Benoist", "A first-year drummer at a music school is picked by its most feared teacher. The pursuit of greatness becomes a contest over how much abuse he will take.", 106],
  ["Blade Runner 2049", 2017, "Denis Villeneuve", "Science Fiction,Drama,Mystery", "Ryan Gosling,Harrison Ford,Ana de Armas", "An officer who hunts rogue replicants digs up a secret that could upset what is left of society. The trail leads him to a man who disappeared thirty years earlier.", 164],
  ["Knives Out", 2019, "Rian Johnson", "Mystery,Comedy,Crime", "Daniel Craig,Ana de Armas,Chris Evans", "A wealthy novelist is found dead the morning after his birthday party. A private detective works through a house full of relatives, each with a reason to lie.", 130],
  ["The Godfather", 1972, "Francis Ford Coppola", "Crime,Drama", "Marlon Brando,Al Pacino,James Caan", "The head of a New York crime family survives an attempt on his life. His youngest son, who wanted no part of the business, steps in and is changed by it.", 175],
  ["Amélie", 2001, "Jean-Pierre Jeunet", "Comedy,Romance", "Audrey Tautou,Mathieu Kassovitz,Rufus", "A shy waitress in Montmartre decides to secretly improve the lives of those around her. Doing something about her own loneliness turns out to be much harder.", 122],
  ["Hereditary", 2018, "Ari Aster", "Horror,Mystery,Drama", "Toni Collette,Alex Wolff,Milly Shapiro", "After her mother dies, an artist and her family are struck by a series of losses. What they learn about their ancestors suggests none of it is chance.", 127],
  ["Spider-Man: Into the Spider-Verse", 2018, "Peter Ramsey", "Animation,Action,Adventure", "Shameik Moore,Jake Johnson,Hailee Steinfeld", "Brooklyn teenager Miles Morales is bitten by a spider and meets other Spider-People pulled from other worlds. He has to learn fast if any of them are to get home.", 117],
  ["Before Sunrise", 1995, "Richard Linklater", "Romance,Drama", "Ethan Hawke,Julie Delpy,Andrea Eckert", "An American and a French student meet on a train and get off together in Vienna. They have one night to walk and talk before he flies home.", 101],
  ["No Country for Old Men", 2007, "Joel Coen", "Crime,Thriller,Drama", "Josh Brolin,Javier Bardem,Tommy Lee Jones", "A hunter finds a drug deal gone wrong in the Texas desert and takes the money. A relentless killer comes after him, and an ageing sheriff tries to keep up.", 122],
  ["Superbad", 2007, "Greg Mottola", "Comedy", "Jonah Hill,Michael Cera,Christopher Mintz-Plasse", "Two inseparable high school seniors are about to head to different colleges. Getting alcohol to one party turns into a very long night.", 113],
  ["Princess Mononoke", 1997, "Hayao Miyazaki", "Animation,Fantasy,Adventure", "Yoji Matsuda,Yuriko Ishida,Yuko Tanaka", "A young prince with a curse travels west looking for a cure. He lands in a war between the spirits of a forest and a town that lives by clearing it.", 133],
];

export const sampleMovies: CatalogMovie[] = rows.map(
  ([title, year, director, genres, cast, description, runtime], i) => ({
    id: `sample-${i + 1}`,
    title,
    year,
    posterUrl: "",
    description,
    runtime,
    genres: genres.split(","),
    director,
    cast: cast.split(","),
    popularity: rows.length - i,
  }),
);

export const sampleCatalog: CatalogSource = {
  sample: true,
  popular: async (page) => (page === 1 ? sampleMovies : []),
  similar: async () => [],
};
