export const isEmail = (s) => {
  const re = /\S+@\S+\.\S+/;
  return re.test(s);
};
