/** Production Tailwind build config.
 *  Compile:  npx tailwindcss@3 -c tailwind.config.js -i tailwind.src.css -o styles.css --minify
 *  Scans index.html + booking.js so only classes actually used are emitted. */
module.exports = {
  content: ['./index.html', './booking.js'],
  theme: {
    extend: {
      colors: {
        govBlue: '#AE0E0E',
        govBlueDark: '#8A0B0B',
        govGold: '#FFCC00',
        govGoldDark: '#d4a800',
        govGray: '#f4f6f9',
        textDark: '#1a1a1a',
      },
      fontFamily: {
        /* Brand font is Helvetica Neue (Frester); self-hosted Inter is the near-identical fallback */
        sans: ['"Helvetica Neue"', 'Helvetica', 'Inter', '-apple-system', 'Arial', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      borderRadius: { btn: '8px', card: '16px' },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.05), 0 8px 24px -12px rgba(16,24,40,0.18)',
        lift: '0 12px 32px -12px rgba(16,24,40,0.32)',
      },
    },
  },
  plugins: [],
};
