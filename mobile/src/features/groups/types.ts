/** Gruppo di amici con una chat comune (io ne faccio sempre parte). */
export type Group = {
  id: string;
  name: string;
  /* Gli altri membri (id degli amici). */
  memberIds: string[];
};
