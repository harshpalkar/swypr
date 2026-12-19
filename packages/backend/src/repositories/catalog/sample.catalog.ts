import { CatalogMovie } from "../../types/movie";
import { CatalogSource } from "./catalog";

// Stand-in films for running without a TMDB key. Most popular first.
type Row = [title: string, year: number, director: string, genres: string, cast: string, description: string];

const rows: Row[] = [
  ["Inception", 2010, "Christopher Nolan", "Science Fiction,Thriller,Action", "Leonardo DiCaprio,Joseph Gordon-Levitt,Elliot Page", "A thief who enters dreams is asked to plant an idea instead of stealing one."],
  ["The Dark Knight", 2008, "Christopher Nolan", "Action,Crime,Drama", "Christian Bale,Heath Ledger,Aaron Eckhart", "Batman faces a criminal who wants to show that anyone can be corrupted."],
  ["Interstellar", 2014, "Christopher Nolan", "Science Fiction,Drama,Adventure", "Matthew McConaughey,Anne Hathaway,Jessica Chastain", "A pilot leaves his children to search for a new home for humanity."],
  ["Parasite", 2019, "Bong Joon-ho", "Thriller,Comedy,Drama", "Song Kang-ho,Lee Sun-kyun,Cho Yeo-jeong", "A struggling family talks its way into the household of a rich one."],
  ["Spirited Away", 2001, "Hayao Miyazaki", "Animation,Fantasy,Family", "Rumi Hiiragi,Miyu Irino,Mari Natsuki", "A girl works in a bathhouse for spirits to free her parents."],
  ["The Matrix", 1999, "Lana Wachowski", "Science Fiction,Action", "Keanu Reeves,Laurence Fishburne,Carrie-Anne Moss", "A programmer learns that his world is a simulation."],
  ["Pulp Fiction", 1994, "Quentin Tarantino", "Crime,Thriller", "John Travolta,Samuel L. Jackson,Uma Thurman", "Hitmen, a boxer and a pair of robbers cross paths in Los Angeles."],
  ["La La Land", 2016, "Damien Chazelle", "Romance,Music,Drama", "Ryan Gosling,Emma Stone,John Legend", "A pianist and an actress fall in love while chasing their careers."],
  ["Get Out", 2017, "Jordan Peele", "Horror,Thriller,Mystery", "Daniel Kaluuya,Allison Williams,Bradley Whitford", "A visit to his girlfriend's parents turns sinister."],
  ["Mad Max: Fury Road", 2015, "George Miller", "Action,Adventure,Science Fiction", "Tom Hardy,Charlize Theron,Nicholas Hoult", "A desert chase to free captives from a warlord."],
  ["The Grand Budapest Hotel", 2014, "Wes Anderson", "Comedy,Drama", "Ralph Fiennes,Tony Revolori,Saoirse Ronan", "A concierge and his lobby boy are caught up in a fight over a painting."],
  ["Arrival", 2016, "Denis Villeneuve", "Science Fiction,Drama,Mystery", "Amy Adams,Jeremy Renner,Forest Whitaker", "A linguist tries to talk with visitors before the world's armies act."],
  ["Coco", 2017, "Lee Unkrich", "Animation,Family,Music", "Anthony Gonzalez,Gael García Bernal,Benjamin Bratt", "A boy who loves music crosses into the land of the dead."],
  ["Whiplash", 2014, "Damien Chazelle", "Drama,Music", "Miles Teller,J.K. Simmons,Melissa Benoist", "A young drummer meets a teacher who will do anything to push him."],
  ["Blade Runner 2049", 2017, "Denis Villeneuve", "Science Fiction,Drama,Mystery", "Ryan Gosling,Harrison Ford,Ana de Armas", "An officer uncovers a secret that could upset what is left of society."],
  ["Knives Out", 2019, "Rian Johnson", "Mystery,Comedy,Crime", "Daniel Craig,Ana de Armas,Chris Evans", "A detective sorts through a wealthy family after its patriarch dies."],
  ["The Godfather", 1972, "Francis Ford Coppola", "Crime,Drama", "Marlon Brando,Al Pacino,James Caan", "The reluctant son of a crime boss is drawn into the family business."],
  ["Amélie", 2001, "Jean-Pierre Jeunet", "Comedy,Romance", "Audrey Tautou,Mathieu Kassovitz,Rufus", "A shy waitress quietly rearranges the lives of people around her."],
  ["Hereditary", 2018, "Ari Aster", "Horror,Mystery,Drama", "Toni Collette,Alex Wolff,Milly Shapiro", "A grieving family finds something terrible in its past."],
  ["Spider-Man: Into the Spider-Verse", 2018, "Peter Ramsey", "Animation,Action,Adventure", "Shameik Moore,Jake Johnson,Hailee Steinfeld", "A teenager meets other Spider-People from other worlds."],
  ["Before Sunrise", 1995, "Richard Linklater", "Romance,Drama", "Ethan Hawke,Julie Delpy,Andrea Eckert", "Two strangers spend one night walking around Vienna."],
  ["No Country for Old Men", 2007, "Joel Coen", "Crime,Thriller,Drama", "Josh Brolin,Javier Bardem,Tommy Lee Jones", "A man takes drug money and is hunted for it."],
  ["Superbad", 2007, "Greg Mottola", "Comedy", "Jonah Hill,Michael Cera,Christopher Mintz-Plasse", "Two friends try to have one big night before college."],
  ["Princess Mononoke", 1997, "Hayao Miyazaki", "Animation,Fantasy,Adventure", "Yoji Matsuda,Yuriko Ishida,Yuko Tanaka", "A cursed prince is caught between a forest and an iron town."],
];

export const sampleMovies: CatalogMovie[] = rows.map(
  ([title, year, director, genres, cast, description], i) => ({
    id: `sample-${i + 1}`,
    title,
    year,
    posterUrl: "",
    description,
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
