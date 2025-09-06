
import React, { useState } from 'react';

// cardsPerView: how many cards to show at once (default 1)
export default function Carousel({ items, renderItem, cardsPerView = 1 }) {
    const [idx, setIdx] = useState(0);
    if (!items.length) return null;
    // Clamp cardsPerView
    const n = Math.max(1, Math.min(cardsPerView, items.length));
    // Calculate visible items (wrap around)
    const visible = [];
    for (let i = 0; i < n; i++) {
        visible.push(items[(idx + i) % items.length]);
    }
    const prev = () => setIdx(i => (i - 1 + items.length) % items.length);
    const next = () => setIdx(i => (i + 1) % items.length);

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            justifyContent: 'center',
            background: 'linear-gradient(120deg, #fffbe6 0%, #ffe0e0 100%)',
            borderRadius: 24,
            boxShadow: '0 6px 32px #c0392b33, 0 1.5px 0 #fff inset',
            border: '3px solid #ffd180',
            padding: '32px 24px',
            margin: '32px 0',
            position: 'relative',
            zIndex: 10,
        }}>
            {items.length > n && (
                <button
                    onClick={prev}
                    style={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: '#ff3c00',
                        color: '#fff',
                        border: '4px solid #ffd180',
                        fontSize: 48,
                        fontWeight: 900,
                        boxShadow: '0 2px 16px #0002',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'background .2s',
                        position: 'absolute',
                        left: -80,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 20,
                    }}
                    aria-label='Anterior'
                >
                    &#60;
                </button>
            )}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
                position: 'relative',
            }}>
                {visible.map((item, i) => (
                    <div key={i} style={{ position: 'relative', zIndex: 2 }}>{renderItem(item)}</div>
                ))}
            </div>
            {items.length > n && (
                <button
                    onClick={next}
                    style={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: '#ff3c00',
                        color: '#fff',
                        border: '4px solid #ffd180',
                        fontSize: 48,
                        fontWeight: 900,
                        boxShadow: '0 2px 16px #0002',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'background .2s',
                        position: 'absolute',
                        right: -80,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 20,
                    }}
                    aria-label='Próximo'
                >
                    &#62;
                </button>
            )}
        </div>
    );
}
