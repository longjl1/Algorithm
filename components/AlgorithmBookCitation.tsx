import { ArrowUpRight } from "lucide-react";
import { algorithmBook as book } from "@/lib/algorithm-book";

export default function AlgorithmBookCitation({
  english,
}: {
  english: boolean;
}) {
  return (
    <div className="book-citation">
      <p>
        {book.authors}. <cite>{book.title}</cite>, {book.edition}{" "}
        {book.publisher}, {book.year}.
      </p>
      <a href={book.url}>
        {english ? "Publisher’s book page" : "出版社书目页"} <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}
