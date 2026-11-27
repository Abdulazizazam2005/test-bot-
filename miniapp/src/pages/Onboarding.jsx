import { useRef, useState } from 'react';
import { haptic } from '../telegram';

const slides = [
  {
    emoji: '🍕',
    title: 'Sizni ochlik qiynayaptimi?',
    text: 'Biz issiqqina pizzalarni tezkor yetkazamiz.',
    bg: 'linear-gradient(135deg,#ffe3e0,#fff4e6)',
  },
  {
    emoji: '🛵',
    title: 'Bu qanday ishlaydi?',
    text: 'Tanlang, buyurtma bering va rohatlaning.',
    bg: 'linear-gradient(135deg,#e6f4ff,#eefbf3)',
  },
  {
    emoji: '🤝',
    title: '10,000+ odam',
    text: 'allaqachon biz bilan.',
    bg: 'linear-gradient(135deg,#f3e8ff,#ffe9f3)',
  },
];

export default function Onboarding({ onFinish }) {
  const [index, setIndex] = useState(0);
  const touchX = useRef(null);
  const last = index === slides.length - 1;

  const go = (i) => {
    setIndex(Math.max(0, Math.min(slides.length - 1, i)));
    haptic('light');
  };

  const next = () => (last ? finish() : go(index + 1));
  const finish = () => {
    haptic('success');
    onFinish();
  };

  return (
    <div
      className="onboarding"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (dx < -50) go(index + 1);
        if (dx > 50) go(index - 1);
        touchX.current = null;
      }}
    >
      <div className="onb-top">
        {!last && (
          <button className="link-btn" onClick={finish}>
            O'tkazib yuborish
          </button>
        )}
      </div>

      <div className="onb-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s) => (
          <div className="onb-slide" key={s.title}>
            <div className="onb-illustration" style={{ background: s.bg }}>
              <span>{s.emoji}</span>
            </div>
            <h1>{s.title}</h1>
            <p>{s.text}</p>
          </div>
        ))}
      </div>

      <div className="onb-bottom">
        <div className="dots">
          {slides.map((s, i) => (
            <span key={s.title} className={i === index ? 'dot active' : 'dot'} onClick={() => go(i)} />
          ))}
        </div>
        <button className="btn btn-primary btn-xl" onClick={next}>
          {last ? 'Boshla' : 'Keyingi'}
        </button>
      </div>
    </div>
  );
}
