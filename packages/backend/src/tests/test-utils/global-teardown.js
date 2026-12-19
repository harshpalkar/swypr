module.exports = async () => {
  await globalThis.__pg.server.stop();
  await globalThis.__pg.db.close();
};
