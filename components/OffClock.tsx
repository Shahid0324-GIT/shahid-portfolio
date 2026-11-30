import ChapterHead from "@/components/ChapterHead";
import GameShelf from "@/components/offclock/GameShelf";
import MangaShelf from "@/components/offclock/MangaShelf";
import Bookshelf from "@/components/offclock/Bookshelf";
import CookingPot from "@/components/offclock/CookingPot";

export default function OffClock() {
  return <section className="off-section" id="offclock" aria-labelledby="off-title">
    <div className="section-shell">
      <ChapterHead episode="第四話" label="Off the clock" id="off-title" title="Side of me that doesn't ship">
        Games, manga, thick fantasy books and a stove. This is where the other hours go.
      </ChapterHead>
      <GameShelf />
      <MangaShelf />
      <Bookshelf />
      <CookingPot />
      <p className="credits-note">Cover art and titles belong to their respective publishers. Sources: Steam, the App Store, AniList and Open Library.</p>
    </div>
  </section>;
}
