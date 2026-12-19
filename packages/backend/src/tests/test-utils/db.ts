import { dataSource } from "../../db";

export const useDatabase = () => {
  beforeAll(async () => {
    await dataSource.initialize();
  });
  beforeEach(async () => {
    await dataSource.query("TRUNCATE swipe, movie");
  });
  afterAll(async () => {
    await dataSource.destroy();
  });
};
