export const algorithmBook = {
  authors:
    "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein",
  title: "Introduction to Algorithms",
  edition: "4th ed.",
  publisher: "MIT Press",
  year: 2022,
  url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
};

export function sectionReading(section: string, english: boolean) {
  return english
    ? `Further reading: Introduction to Algorithms, 4th ed., §${section}`
    : `延伸阅读 · 《算法导论》第 4 版，§${section}`;
}
