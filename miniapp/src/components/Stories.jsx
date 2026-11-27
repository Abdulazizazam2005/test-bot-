import { useEffect, useState } from 'react';
import { storageGet, storageSet } from '../telegram';

const img = (id) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;

const stories = [
  {
    id: 's1',
    title: 'Aksiya',
    image: img('photo-1571407970349-bc81e7e96d47'),
    heading: '2-pizzaga 20% chegirma',
    text: "Ikki pizza buyurtma qiling — ikkinchisi arzonroq!",
  },
  {
    id: 's2',
    title: 'Yangilik',
    image: img('photo-1594007654729-407eedc4be65'),
    heading: 'Qazi pizza',
    text: "Milliy ta'mdagi yangi pizzamizni tatib ko'ring.",
  },
  {
    id: 's3',
    title: 'Yetkazish',
    image: img('photo-1604382354936-07c5d9983bd3'),
    heading: '30 daqiqada',
    text: 'Kechiksak — keyingi pizza biz tomondan sovg\'a.',
  },
  {
    id: 's4',
    title: 'Oshxona',
    image: img('photo-1593560708920-61dd98c46a4e'),
    heading: 'Tandirda pishiriladi',
    text: 'Har bir pizza buyurtmadan keyin yangi tayyorlanadi.',
  },
];

const DURATION = 5000;

export default function Stories() {
  const [seen, setSeen] = useState([]);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    storageGet('stories_seen').then((v) => {
      try {
        setSeen(JSON.parse(v) || []);
      } catch {
        setSeen([]);
      }
    });
  }, []);

  useEffect(() => {
    if (open === null) return undefined;
    const id = stories[open].id;
    setSeen((s) => {
      if (s.includes(id)) return s;
      const next = [...s, id];
      storageSet('stories_seen', JSON.stringify(next));
      return next;
    });
    const t = setTimeout(() => setOpen((i) => (i < stories.length - 1 ? i + 1 : null)), DURATION);
    return () => clearTimeout(t);
  }, [open]);

  const current = open !== null ? stories[open] : null;

  return (
    <>
      <div className="stories">
        {stories.map((s, i) => (
          <button key={s.id} className="story" onClick={() => setOpen(i)}>
            <span className={seen.includes(s.id) ? 'story-ring seen' : 'story-ring'}>
              <img src={s.image} alt={s.title} />
            </span>
            <span className="story-title">{s.title}</span>
          </button>
        ))}
      </div>

      {current && (
        <div className="story-viewer" style={{ backgroundImage: `url(${current.image})` }}>
          <div className="story-progress">
            {stories.map((s, i) => (
              <div key={s.id} className="bar">
                <div
                  key={`${s.id}-${open}`}
                  className={i < open ? 'fill full' : i === open ? 'fill running' : 'fill'}
                  style={{ animationDuration: `${DURATION}ms` }}
                />
              </div>
            ))}
          </div>
          <button className="story-close" onClick={() => setOpen(null)}>
            ✕
          </button>
          <div className="story-tap left" onClick={() => setOpen((i) => Math.max(0, i - 1))} />
          <div
            className="story-tap right"
            onClick={() => setOpen((i) => (i < stories.length - 1 ? i + 1 : null))}
          />
          <div className="story-caption">
            <h2>{current.heading}</h2>
            <p>{current.text}</p>
          </div>
        </div>
      )}
    </>
  );
}
