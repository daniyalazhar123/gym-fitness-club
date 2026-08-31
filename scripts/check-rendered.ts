// Test if trainer images are accessible via the dev server
async function check() {
  const files = [
    'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80',
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&q=80',
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80',
  ];
  for (const f of files) {
    try {
      const r = await fetch('http://localhost:3000' + encodeURI(f));
      console.log(f, '->', r.status, r.headers.get('content-type'));
    } catch (e) {
      console.log(f, '-> ERROR', e instanceof Error ? e.message : String(e));
    }
  }
}
check();
