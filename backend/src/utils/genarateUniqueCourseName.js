const genarateUniqueCourseName = (title) => {
  const uniqueCourseName = `${Math.floor(Math.random() * 1000 + 1)}-${title.toUpperCase()}`;

  return uniqueCourseName;
};

export { genarateUniqueCourseName };
