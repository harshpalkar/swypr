import { mockMovieService } from "../test-utils/mockServices";
import request from "supertest";
import app from "../../app";
import { NotFoundError } from "../../errors";
import { buildMovie } from "../factories/movie.factory";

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
                buildMovie(),
                buildMovie({ id: "2", title: "Interstellar", year: 2014 }),
            ];
            mockMovieService.getSuggestions.mockResolvedValue(movies);
            const response = await request(app).get("/movies").set("X-Swypr-Id", "11111111-1111-4111-8111-111111111111");
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ data: movies });
        })

        it('should return empty array when no movies are available', async () => {
            mockMovieService.getSuggestions.mockResolvedValue([]);
            const response = await request(app).get("/movies").set("X-Swypr-Id", "11111111-1111-4111-8111-111111111111");
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ data: [] });
        })
    })

    describe("GET /movies/:id", () => {
        it('should return a movie by id', async () => {
            const movie = buildMovie();
            mockMovieService.getMovieById.mockResolvedValue(movie);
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
