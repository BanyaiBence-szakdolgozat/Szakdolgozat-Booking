export const toLocalInput = (isoString) => {
  const d = new Date(isoString);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

export const sortByDate = (list) =>
  [...list].sort((a, b) => new Date(a.date) - new Date(b.date));
