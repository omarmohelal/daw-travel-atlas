// Close-up photographs for the 25 route stops.
// Reads photo-src/stops/_verified.json and photo-src/stops/<key>.jpg, writes 4:3 crops (centred on the
// focal point, clamped to the image) as AVIF + WebP at 480 and 960 wide into public/stops/, plus
// src/content/stop-photos.json (width list, average colour, alt text, credit). Crop and resize only.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DIR = 'photo-src/stops';
const OUT = 'public/stops';
const WIDTHS = [480, 960];
const ASPECT = 4 / 3;

// Per-stop overrides: cx / cy replace the focal point (0..1), size < 1 zooms in.
const OVERRIDES = {
  // Passers-by stand in the left foreground: zoom in and move right so the ferry is the subject.
  'istanbul-dawn__eminonu-pier': { cx: 0.56, cy: 0.45, size: 0.66 },
};

const ALT = {
  'istanbul-dawn__eminonu-pier': ['The Sh-Fatih city ferry moored at the Eminönü pier in warm evening light, with a cruise ship across the water.', 'العبارة شـ-فاتح راسية عند رصيف أمينونو في ضوء المساء الدافئ، وخلفها سفينة سياحية على الجانب الآخر من الماء.'],
  'istanbul-dawn__galata-bridge': ['The deck of Galata Bridge in low sun, with a patterned white railing, fishing rods and anglers, and ferries and mosques beyond.', 'سطح جسر غلطة في الشمس المنخفضة، بسياجه الأبيض المزخرف وصنانير الصيد والصيادين، وخلفه العبارات والمساجد.'],
  'istanbul-dawn__karakoy-pier': ['The Karaköy ferry pier terminal seen from the water, with a cruise ship behind it and the Bosphorus Bridge in the distance.', 'مبنى رصيف عبّارات قره كوي كما يُرى من الماء، وخلفه سفينة سياحية وجسر البوسفور في البعيد.'],
  'istanbul-afternoon__st-stephen': ['The white and gold bell tower and gabled facade of the Bulgarian St. Stephen Church against a deep blue sky.', 'برج الجرس الأبيض والذهبي والواجهة ذات الجملون في كنيسة القديس ستيفان البلغارية على خلفية سماء زرقاء داكنة.'],
  'istanbul-afternoon__phanar-college': ['The red brick octagonal tower of the Phanar college, with arched windows, a Greek inscription dated 1881 and a grey dome.', 'البرج المثمن من الطوب الأحمر في كلية فنار، بنوافذه المقوسة ونقش يوناني مؤرخ بعام 1881 وقبة رمادية.'],
  'istanbul-afternoon__kiremit-street': ['A row of brightly painted Balat houses in pink, teal, orange, blue and yellow, with ivy and balconies under a vivid blue sky.', 'صف من بيوت بالات الملونة بالوردي والأخضر المزرق والبرتقالي والأزرق والأصفر، مع اللبلاب والشرفات تحت سماء زرقاء صافية.'],
  'istanbul-dusk__mihrimah-uskudar': ['The painted central dome seen from below, with calligraphic roundels and green and cream striped arches.', 'القبة المركزية المزخرفة كما تُرى من الأسفل، بميداليات الخط العربي وأقواس مخططة بالأخضر والكريمي.'],
  'istanbul-dusk__semsi-pasha': ['Şemsi Pasha Mosque in daylight, with its grey lead dome, slender minaret and brick and stone medrese wall under a clear blue sky.', 'مسجد شمسي باشا في ضوء النهار، بقبته الرصاصية الرمادية ومئذنته النحيلة وجدار المدرسة من الطوب والحجر تحت سماء صافية.'],
  'istanbul-dusk__maidens-tower': ["The Maiden's Tower on its islet seen from the Üsküdar shore under an overcast sky, with the Sultanahmet skyline and Hagia Sophia behind.", 'برج الفتاة على جزيرته الصغيرة كما يُرى من شاطئ أسكودار تحت سماء غائمة، وخلفه أفق السلطان أحمد وآيا صوفيا.'],
  'cairo-dawn__bab-al-futuh': ['Front view of Bab al-Futuh, with two round crenellated stone towers flanking the arched gateway under a hazy pale sky.', 'منظر أمامي لباب الفتوح، ببرجين حجريين مستديرين مسننين على جانبي البوابة المقوسة تحت سماء شاحبة ضبابية.'],
  'cairo-dawn__al-hakim': ['The fluted stone minaret of Al-Hakim Mosque above the stepped crenellated wall, against a bright blue sky with clouds.', 'مئذنة مسجد الحاكم الحجرية المضلعة فوق السور المسنن المدرّج، على خلفية سماء زرقاء ساطعة وسحب.'],
  'cairo-dawn__qalawun': ['Looking up at the carved Qalawun minaret on al-Muizz street, with a second minaret and the curved underside of the Sabil of Ismail Pasha.', 'نظرة إلى الأعلى نحو مئذنة قلاوون المنحوتة في شارع المعز، مع مئذنة ثانية والسطح المنحني لسبيل إسماعيل باشا.'],
  'cairo-afternoon__ibn-tulun': ['The courtyard of the Mosque of Ibn Tulun, with arcades, the domed fountain house on the right and the spiral minaret on the left.', 'صحن مسجد ابن طولون، بأروقته وقبة الميضأة على اليمين والمئذنة الحلزونية على اليسار.'],
  'cairo-afternoon__gayer-anderson': ['Carved wooden mashrabiya screens framing a view of a minaret and Cairo rooftops, with a dark jar at lower left.', 'مشربيات خشبية منحوتة تؤطر منظرًا لمئذنة وأسطح القاهرة، مع جرة داكنة في الأسفل على اليسار.'],
  'cairo-afternoon__sultan-hassan': ['The recessed entrance portal of the Sultan Hasan mosque-madrasa, with a muqarnas hood, carved stone bands and hanging lamps over the dark doorway.', 'المدخل الغائر لمسجد ومدرسة السلطان حسن، بطاقيته المقرنصة وأشرطة الحجر المنحوتة والقناديل المعلقة فوق الباب المظلم.'],
  'cairo-dusk__azhar-hill': ['A garden in Al-Azhar Park with a wooden pavilion, green lawns and trees, and the minarets and domes of historic Cairo on the skyline.', 'حديقة في حديقة الأزهر مع جناح خشبي ومروج خضراء وأشجار، وتظهر مآذن وقباب القاهرة التاريخية في الأفق.'],
  'cairo-dusk__ayyubid-wall': ['The restored Ayyubid wall with a round tower and arched gate above a paved park path, with Darb al-Ahmar brick houses behind.', 'السور الأيوبي المرمم ببرج مستدير وبوابة مقوسة فوق ممر مرصوف في الحديقة، وخلفه بيوت الدرب الأحمر من الطوب.'],
  'cairo-dusk__azhar-lake': ['A still waterway in Al-Azhar Park with reeds and flowering shrubs on its bank, a lawn in front and a small pavilion among trees at left.', 'مجرى مائي ساكن في حديقة الأزهر مع قصب وشجيرات مزهرة على ضفته، ومرج في المقدمة وجناح صغير بين الأشجار على اليسار.'],
  'siwa-dawn__shali': ['Sunrise from the top of Shali fortress, with the sun on the horizon behind hills, a kershef wall in the foreground and town roofs and palms below.', 'شروق الشمس من أعلى قلعة شالي، والشمس على الأفق خلف التلال، وجدار من الكرشيف في المقدمة وأسطح البلدة والنخيل في الأسفل.'],
  'siwa-dawn__gebel-al-mawta': ['The sandy slope of Gebel al-Mawta pitted with rock-cut tomb openings, with Siwa town and palm groves beyond.', 'المنحدر الرملي لجبل الموتى وفيه فتحات المقابر المنحوتة في الصخر، وخلفه بلدة سيوة وبساتين النخيل.'],
  'siwa-afternoon__oracle-temple': ['The ruined mud and stone walls of the Oracle temple on the Aghurmi rock, with the salt lake and palm groves of Siwa behind.', 'الجدران المتهدمة من الطين والحجر لمعبد الوحي على صخرة أغورمي، وخلفها البحيرة المالحة وبساتين نخيل سيوة.'],
  'siwa-afternoon__umm-ubayda': ['A single standing sandstone wall of the Temple of Amun, with fallen blocks beside it, excavated ground and palm trees behind.', 'جدار واحد قائم من الحجر الرملي في معبد آمون، وبجانبه كتل ساقطة، وأرض منقّب فيها ونخيل في الخلف.'],
  'siwa-afternoon__cleopatra-spring': ['The round stone-rimmed spring pool seen at water level in bright daylight, with date palms and a reed fence behind.', 'بركة العين المستديرة ذات الحافة الحجرية كما تُرى من مستوى الماء في ضوء النهار الساطع، وخلفها نخيل التمر وسياج من القصب.'],
  'siwa-dusk__shali': ['Warm low sunlight on the mud-brick ruins of Shali, with the old minaret, the town and the palm grove beyond.', 'ضوء الشمس المنخفض الدافئ على أطلال شالي المبنية من الطوب اللبن، وخلفها المئذنة القديمة والبلدة وبستان النخيل.'],
  'siwa-dusk__fatnas': ['Sunset over Lake Siwa from the Fatnas shore, with the sun and its reflection mid-frame, a palm frond at top right and a wooden jetty on the horizon.', 'غروب الشمس فوق بحيرة سيوة من شاطئ فطناس، والشمس وانعكاسها في منتصف الصورة، وسعفة نخيل أعلى اليمين ورصيف خشبي عند الأفق.'],
};

const num = (v, fallback) => {
  const n = parseFloat(String(v ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n / 100 : fallback;
};
const hex = (data) => '#' + [data[0], data[1], data[2]].map((v) => v.toString(16).padStart(2, '0')).join('');

function region(meta, { cx, cy, size = 1 }) {
  let w = meta.width;
  let h = w / ASPECT;
  if (h > meta.height) { h = meta.height; w = h * ASPECT; }
  w = Math.round(w * size); h = Math.round(h * size);
  const left = Math.round(Math.min(Math.max(cx * meta.width - w / 2, 0), meta.width - w));
  const top = Math.round(Math.min(Math.max(cy * meta.height - h / 2, 0), meta.height - h));
  return { left, top, width: w, height: h };
}

const rows = JSON.parse(fs.readFileSync(path.join(DIR, '_verified.json'), 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const result = {};

for (const row of rows) {
  const key = row.key;
  const src = path.join(DIR, `${key}.jpg`);
  const meta = await sharp(src).metadata();
  const [fx, fy] = String(row.focal).replace(/["']/g, '').trim().split(/\s+/);
  const box = region(meta, { cx: num(fx, 0.5), cy: num(fy, 0.5), ...OVERRIDES[key] });
  const base = sharp(src).extract(box);
  for (const w of WIDTHS) {
    const img = base.clone().resize({ width: w, height: Math.round(w / ASPECT), fit: 'cover' });
    await img.clone().avif({ quality: 52, effort: 5 }).toFile(`${OUT}/${key}-${w}.avif`);
    await img.clone().webp({ quality: 74 }).toFile(`${OUT}/${key}-${w}.webp`);
  }
  const { data } = await base.clone().resize(1, 1).raw().toBuffer({ resolveWithObject: true });
  const f = row.final;
  const [en, ar] = ALT[key];
  result[key] = {
    w: WIDTHS,
    color: hex(data),
    alt: { en, ar },
    credit: {
      creator: f.creator.replace(/^User:/, ''),
      license: f.licence,
      licenseUrl: f.licence_url || '',
      source: f.page,
    },
  };
  console.log('built', key);
}

fs.mkdirSync('src/content', { recursive: true });
fs.writeFileSync('src/content/stop-photos.json', JSON.stringify(result, null, 2) + '\n');
