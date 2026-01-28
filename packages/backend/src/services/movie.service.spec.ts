import { MovieService } from "./movie.service";
import { NotFoundError } from "../errors";
import { Movie } from "../types/movie";

describe("MovieService", () => {
  let repo: {
    findAll: jest.Mock;
    findById: jest.Mock;
    deleteById: jest.Mock;
  };

  let service: MovieService;
  let mockMovie: Movie = {
    id: "1",
    title: "Inception",
    posterUrl: "https://image.tmdb.org/t/p/w500/inception.jpg",
    year: 2010,
  };

  beforeEach(() => {
    repo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      deleteById: jest.fn(),
    };
    service = new MovieService(repo as any);
  });

  describe("getAllMovies", () => {
    it("returns all the movies from repository", () => {
      repo.findAll.mockReturnValue([mockMovie]);

      const result = service.getAllMovies();
      expect(result).toEqual([mockMovie]);
      expect(repo.findAll).toHaveBeenCalledTimes(1);
    });
  });
  describe("getMovieById", () => {
    it("returns movie when it exists", () => {
      repo.findById.mockReturnValue(mockMovie);

      const result = service.getMovieById("1");

      expect(result).toEqual(mockMovie);
      expect(repo.findById).toHaveBeenCalledWith("1");
    });

    it("throws NotFoundError when movie does not exist", () => {
      repo.findById.mockReturnValue(undefined);

      expect(() => service.getMovieById("999")).toThrow(NotFoundError);

      expect(repo.findById).toHaveBeenCalledWith("999");
    });
  });

  describe("deleteMovie", () => {
    it("deletes movie successfully", () => {
      repo.deleteById.mockReturnValue(true);

      expect(() => service.deleteMovie("1")).not.toThrow();
      expect(repo.deleteById).toHaveBeenCalledWith("1");
    });

    it("throws NotFoundError when movie does not exist", () => {
      repo.deleteById.mockReturnValue(false);

      expect(() => service.deleteMovie("999")).toThrow(NotFoundError);

      expect(repo.deleteById).toHaveBeenCalledWith("999");
    });
  });

  describe("swipeMovie", () => {
    it("throws NotFoundError when movie does not exist", () => {
      repo.findById.mockReturnValue(undefined);

      expect(() =>
        service.swipeMovie({ movieId: "999", direction: "left" }),
      ).toThrow(NotFoundError);

      expect(repo.findById).toHaveBeenCalledWith("999");
    });

    it("does not throw when movie exists and direction is left", () => {
      repo.findById.mockReturnValue(mockMovie);

      expect(() =>
        service.swipeMovie({ movieId: "1", direction: "left" }),
      ).not.toThrow();

      expect(repo.findById).toHaveBeenCalledWith("1");
    });
  });
});
