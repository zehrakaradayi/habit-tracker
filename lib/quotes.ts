export const QUOTES: string[] = [
  'Küçük adımlar, büyük değişimlerin başlangıcıdır.',
  'Disiplin, hedeflerinle hayallerin arasındaki köprüdür.',
  'Mükemmel günü bekleme; bugünü mükemmel yap.',
  'Bir alışkanlık, tekrar edilen küçük bir karardır.',
  'İlerleme, mükemmellikten daha değerlidir.',
  'Bugün attığın adım, yarının sonucudur.',
  'Motivasyon seni başlatır, alışkanlık seni bitirir.',
  'Kendine verdiğin sözü tutmak, en büyük başarıdır.',
  'Her tamamlanan hedef, yeni bir özgüven kaynağıdır.',
  'Tutarlılık, yetenekten daha güçlüdür.',
  'Streak bozulabilir; pes etmek seçim değildir.',
  'Bugün yapmadığın şey, yarın iki kat zor gelir.',
  'Hedeflerin büyüklüğü değil, kararlılığın önemlidir.',
  'Her gün %1 gelişmek, bir yılda seni tanınmaz hale getirir.',
  'En iyi zaman şimdi; ikinci en iyi zaman bugün.',
  'Başarı, sıkıcı günlerin toplamıdır.',
  'Kendinle yarış; dünle karşılaştır, başkasıyla değil.',
  'Bir hedefi tamamlamak, bin plandan daha değerlidir.',
  'Zor olan doğru olandır; kolay olan çoğu zaman yanlıştır.',
  'Bugün bırakırsan, yarın daha zor başlarsın.',
];

export function quoteOfTheDay(): string {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return QUOTES[dayOfYear % QUOTES.length];
}
