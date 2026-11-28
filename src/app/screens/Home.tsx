import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { Difficulty } from '../../../types';
import { sfx } from '../../audio/sfx';
import { useT } from '../i18n';
import { updateSettings, useSettings } from '../settings';
import { PuckMark, SoundButton, ThemeButton, Word } from '../ui';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];

/**
 * 主菜单。标题里的 O 是冰球；从它正下方垂下一条线，选项挂在这条线的右边。
 * 线上有一个小冰球标出当前的选项，换选项时它沿着线滚过去。
 */
export default function Home({ onSolo, onLocal, onOnline }: { onSolo: () => void; onLocal: () => void; onOnline: () => void }) {
  const t = useT();
  const settings = useSettings();
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const items = [
    { label: t.solo, start: onSolo },
    { label: t.local, start: onLocal },
    { label: t.online, start: onOnline },
  ];

  const select = (index: number) => {
    if (index === selected) return;
    setSelected(index);
    sfx.pluck(9 + index * 2, 14);
  };

  const shiftLevel = (step: number) => {
    const index = LEVELS.indexOf(settings.difficulty) + step;
    if (index < 0 || index >= LEVELS.length) return;
    updateSettings({ difficulty: LEVELS[index] });
    sfx.pluck(8 + index, 10);
  };

  const handleKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (selected + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
      buttons.current[next]?.focus();
    } else if (selected === 0 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      shiftLevel(event.key === 'ArrowRight' ? 1 : -1);
    }
  };

  return (
    <main className="home">
      <div className="corner">
        <Word className="word--small" onClick={() => updateSettings({ lang: settings.lang === 'zh' ? 'en' : 'zh' })}>{t.otherLanguage}</Word>
        <ThemeButton />
        <SoundButton />
      </div>

      <div className="home__content">
        <h1 className="wordmark" aria-label="Hockey">
          <span className="wordmark__h">H</span>
          <span className="wordmark__rest"><PuckMark className="wordmark__puck" />CKEY</span>
        </h1>

        <nav className="menu" onKeyDown={handleKey} style={{ '--at': selected } as CSSProperties}>
          <span className="menu__line" aria-hidden="true" />
          <PuckMark className="menu__puck" />
          {items.map((item, index) => (
            <div key={index} className={`menu__row ${index === selected ? 'is-selected' : ''}`} onPointerEnter={() => select(index)}>
              <button
                type="button"
                ref={(element) => { buttons.current[index] = element; }}
                className="menu__item"
                onFocus={() => select(index)}
                onClick={() => { sfx.click(); item.start(); }}
              >
                {item.label}
              </button>
              {index === 0 && (
                <div className="menu__levels" role="radiogroup" aria-label={t.solo}>
                  {LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      tabIndex={-1}
                      aria-checked={settings.difficulty === level}
                      className="menu__level"
                      onClick={() => { select(0); updateSettings({ difficulty: level }); sfx.click(); }}
                    >
                      {t.difficulty[level]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>
    </main>
  );
}
