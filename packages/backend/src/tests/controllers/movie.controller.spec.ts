import { mockMovieService } from "../test-utils/mockServices";
import request from "supertest";
import app from "../../app";
import { NotFoundError } from "../../errors";

jest.mock("../../services/movie.service", () => ({
  MovieService: jest.fn().mockImplementation(() => mockMovieService),
}));

describe("MovieController", () => {
    beforeEach(()=> {
        jest.clearAllMocks();
    })
    describe("GET /movies", () => {
        it('should return all movies', async () => {
            const movies = [
                {
                    id: "1",
                    title: "Inception",
                    posterUrl: "https://image.tmdb.org/t/p/w500/inception.jpg",
                    year: 2010,
                },
                {
                    id: "2",
                    title: "Interstellar",
                    posterUrl: "https://image.tmdb.org/t/p/w500/interstellar.jpg",
                    year: 2014,
                },
            ];
            mockMovieService.getAllMovies.mockReturnValue(movies);
            const response = await request(app).get("/movies");
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ data: movies });
        })

        it('should return empty array when no movies are available', async () => {
            mockMovieService.getAllMovies.mockReturnValue([]);
            const response = await request(app).get("/movies");
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ data: [] });
        })
    })

    describe("GET /movies/:id", () => {
        it('should return a movie by id', async () => {
            const movie = {
                id: "1",
                title: "Inception",
                posterUrl: "https://image.tmdb.org/t/p/w500/inception.jpg",
                year: 2010,
            };
            mockMovieService.getMovieById.mockReturnValue(movie);
            const response = await request(app).get("/movies/1");
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ data: movie });
        })

        it('should return 404 when movie is not found', async () => {
            mockMovieService.getMovieById.mockImplementation(() => {
                throw new NotFoundError("Movie not found");
            });
            const response = await request(app).get("/movies/1");
            expect(response.status).toBe(404);
            expect(response.body).toEqual({
                status: "error",
                message: "Movie not found"
            });
        })
    })
})