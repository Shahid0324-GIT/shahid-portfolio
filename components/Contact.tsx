import { ArrowUpRight } from "lucide-react";
import { DATA, SOCIALS } from "@/utils/constants";
import Sprite from "@/components/Sprite";
import Unlock from "@/components/game/Unlock";

export default function Contact() {
  const mail = "mailto:" + DATA.email;
  return <footer className="contact-section" id="contact"><div className="section-shell">
    <div className="contact-main">
      <div>
        <p className="chapter-tag"><span lang="ja">最終話</span>Co-op mode</p>
        <h2>Need a second<br />player?</h2>
        <p className="contact-text">A useful tool, an ambitious product or a stubborn engineering problem. Join the game and tell me about it.</p>
        <a className="button button-hot contact-email" href={mail} data-sfx data-cursor="JOIN">Join as player two <ArrowUpRight size={20} /></a>
        <a className="email-address" href={mail}>{DATA.email}</a>
      </div>
      <div className="lobby">
        <p className="lobby-title">PLAYER SELECT</p>
        <div className="player player-one">
          <span className="player-tag">P1</span>
          <Sprite name="gamepad" size={92} />
          <strong>Shahid</strong>
          <small>Ready</small>
        </div>
        <span className="versus" aria-hidden="true">+</span>
        <a className="player player-two" href={mail} data-sfx data-cursor="JOIN" aria-label="Join as player two by email">
          <span className="player-tag">P2</span>
          <Sprite name="gamepad" size={92} />
          <strong>You?</strong>
          <small>Press start</small>
        </a>
      </div>
    </div>
    <Unlock id="coop" />
    <div className="footer-bottom">
      <span>© {new Date().getFullYear()} {DATA.name}</span>
      <div><a href={SOCIALS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href={SOCIALS.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="#top">Back to camp ↑</a></div>
      <span lang="ja">つづく — to be continued</span>
    </div>
  </div></footer>;
}
