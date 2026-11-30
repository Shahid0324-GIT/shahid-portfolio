"use client";

import Image from "next/image";
import { useState } from "react";
import { BOOKS } from "@/utils/hobbies";
import { unlock } from "@/utils/game";

export default function Bookshelf() {
  const [open, setOpen] = useState<string | null>(null);

  return <div className="bookshelf" id="bookshelf">
    <div className="hobby-head"><h3>The shelf</h3><p>Three worlds I happily get lost in. Pick a series to fan out its books.</p></div>
    <ul className="series-grid">{BOOKS.map(series => <li key={series.id}>
      <button type="button" className="panel series" aria-pressed={open === series.id} data-cursor="PULL" data-sfx
        onClick={() => { setOpen(open === series.id ? null : series.id); unlock("shelf"); }}>
        <span className="series-fan">{series.books.map(book => <span className="book" key={book.title}>
          <Image src={book.cover} alt={`${book.title} cover`} width={300} height={460} unoptimized />
        </span>)}</span>
        <strong>{series.title}</strong>
        <small>by {series.author}</small>
      </button>
    </li>)}</ul>
  </div>;
}
