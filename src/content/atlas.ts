import type { City, CityId, Edition, EditionKey, L, TimeId } from "./types";

/*
  All editorial content lives here. To edit a route, change the edition below.
  Coordinates live in places.json; stop order lives in the `stops` array of each edition
  and must match routes.json (used by scripts/build-maps.mjs). See README, "Editing content".
  Facts are limited to what the listed sources state. Prices and opening hours are left out on purpose.
*/

export const cities: Record<CityId, City> = {
  istanbul: { id: "istanbul", name: { en: "Istanbul", ar: "إسطنبول" }, country: { en: "Türkiye", ar: "تركيا" } },
  cairo: { id: "cairo", name: { en: "Cairo", ar: "القاهرة" }, country: { en: "Egypt", ar: "مصر" } },
  siwa: { id: "siwa", name: { en: "Siwa", ar: "سيوة" }, country: { en: "Egypt", ar: "مصر" } },
};

export const timeNames: Record<TimeId, L> = {
  dawn: { en: "Dawn", ar: "الفجر" },
  afternoon: { en: "Afternoon", ar: "العصر" },
  dusk: { en: "Dusk", ar: "الغروب" },
};

const wiki = (label: string, slug: string) => ({ label, url: `https://en.wikipedia.org/wiki/${slug}` });
const siwaGuide = { label: "Siwa, Wikivoyage", url: "https://en.wikivoyage.org/wiki/Siwa" };

export const editions: Record<EditionKey, Edition> = {
  "istanbul-dawn": {
    city: "istanbul",
    time: "dawn",
    headline: { en: "Istanbul by the first ferry", ar: "إسطنبول مع أول عبّارة" },
    excerpt: {
      en: "Before the bridge fills with traffic, the old city turns pink and a white ferry rounds the palace point. Walk the three piers at the mouth of the Golden Horn while the water is still the loudest thing.",
      ar: "قبل أن يزدحم الجسر، تتورّد المدينة القديمة وتلتفّ عبّارة بيضاء حول رأس القصر. امشِ بين ثلاثة أرصفة عند مدخل القرن الذهبي والماء ما زال أعلى الأصوات.",
    },
    story: {
      en: [
        "Istanbul commutes by water. The white ferries of the city lines tie the European piers to Üsküdar and Kadıköy, and the first sailings leave while the fishing rods are still being set up on the bridge.",
        "This walk is short and flat. It starts on the Eminönü quay, crosses the Golden Horn on the Galata Bridge and ends at the Karaköy pier, where you can step onto a boat and watch the route you just walked slide past.",
      ],
      ar: [
        "إسطنبول تذهب إلى عملها على الماء. عبّارات خطوط المدينة البيضاء تربط الأرصفة الأوروبية بأُسكُدار وقاضي كوي، وأولى الرحلات تغادر والصيادون ما زالوا ينصبون صنانيرهم على الجسر.",
        "المشوار قصير ومستوٍ. يبدأ من رصيف إمينونو، ويعبر القرن الذهبي فوق جسر غلطة، وينتهي عند رصيف قره كوي، حيث تصعد إلى عبّارة وترى الطريق الذي مشيته يمرّ أمامك.",
      ],
    },
    caption: {
      en: "Topkapı Palace and the sea walls of Sarayburnu at sunrise, with a city ferry passing. Seen from the Harem landing across the Bosphorus.",
      ar: "قصر طوب قابي وأسوار سراي بورنو البحرية عند الشروق، وعبّارة تمرّ أمامها. الصورة من مرسى حَرَم على الضفة المقابلة للبوسفور.",
    },
    travel: { en: "On foot, flat, with the bridge in the middle", ar: "سيرًا على الأقدام، طريق مستوٍ يتوسّطه الجسر" },
    stops: [
      {
        place: "eminonu-pier",
        name: { en: "Eminönü ferry piers", ar: "أرصفة عبّارات إمينونو" },
        localName: "Eminönü İskelesi",
        detail: {
          en: "A row of piers on the south bank of the Golden Horn, each serving a different line across the Bosphorus.",
          ar: "صفّ من الأرصفة على الضفة الجنوبية للقرن الذهبي، ولكل رصيف خطّ مختلف يعبر البوسفور.",
        },
        why: {
          en: "At dawn the quay is nearly empty, so you can watch crews cast off without a crowd between you and the water.",
          ar: "عند الفجر يكاد الرصيف يخلو، فتشاهد البحّارة يفكّون الحبال ولا زحام بينك وبين الماء.",
        },
      },
      {
        place: "galata-bridge",
        name: { en: "Galata Bridge", ar: "جسر غلطة" },
        localName: "Galata Köprüsü",
        detail: {
          en: "The current bridge, opened in 1994, is the fifth on this crossing. Anglers line its upper deck and restaurants sit underneath.",
          ar: "الجسر الحالي افتُتح عام 1994 وهو الخامس في هذا الموضع. يصطفّ الصيادون على سطحه العلوي وتحته صفّ من المطاعم.",
        },
        why: {
          en: "The east railing faces the sunrise and the palace point, and the first anglers arrive with the light.",
          ar: "السور الشرقي يواجه الشروق ورأس القصر، وأوائل الصيادين يصلون مع الضوء.",
        },
      },
      {
        place: "karakoy-pier",
        name: { en: "Karaköy pier", ar: "رصيف قره كوي" },
        localName: "Karaköy İskelesi",
        detail: {
          en: "The landing on the north bank, a few steps from the foot of the bridge, with boats to the Asian shore.",
          ar: "المرسى على الضفة الشمالية، على بعد خطوات من نهاية الجسر، ومنه عبّارات إلى الضفة الآسيوية.",
        },
        why: {
          en: "End here and board. From the deck the morning sun sits behind you and lights the skyline you just left.",
          ar: "اختم هنا واصعد إلى العبّارة. من سطحها تكون شمس الصباح خلفك وتضيء الأفق الذي تركته للتوّ.",
        },
      },
    ],
    sources: [
      wiki("Galata Bridge, Wikipedia", "Galata_Bridge"),
      wiki("Eminönü, Wikipedia", "Emin%C3%B6n%C3%BC"),
      { label: "Şehir Hatları, Istanbul city ferry lines", url: "https://www.sehirhatlari.istanbul/en" },
    ],
  },

  "istanbul-afternoon": {
    city: "istanbul",
    time: "afternoon",
    headline: { en: "Balat in paint and iron", ar: "بلاط: طلاءٌ وحديد" },
    excerpt: {
      en: "On the slope above the Golden Horn, doors are red and yellow, window grilles curl like handwriting, and one church is made entirely of cast iron. Afternoon light reaches the bottom of the lanes.",
      ar: "على المنحدر فوق القرن الذهبي أبوابٌ حمراء وصفراء، وشبابيك حديدها ملتفّ كخطّ اليد، وكنيسة كاملة من الحديد المصبوب. ضوء العصر يصل إلى آخر الأزقّة.",
    },
    story: {
      en: [
        "Fener and Balat are neighbouring quarters on the south shore of the Golden Horn. Their streets are steep and narrow, so the painted fronts stay in shadow for much of the morning.",
        "Start at the water and climb. The route is short, but the cobbles are uneven and the hill is real. Leave time to stand still.",
      ],
      ar: [
        "الفنار وبلاط حيّان متجاوران على الشاطئ الجنوبي للقرن الذهبي. شوارعهما شديدة الانحدار وضيّقة، فتبقى الواجهات الملوّنة في الظل معظم الصباح.",
        "ابدأ من عند الماء واصعد. المسار قصير، لكن البلاط غير مستوٍ والطلعة حقيقية. اترك لنفسك وقتًا للوقوف.",
      ],
    },
    caption: {
      en: "Painted doors and iron window grilles on a cobbled lane in Balat, photographed just after midday in May.",
      ar: "أبواب ملوّنة وشبابيك من الحديد المشغول في زقاق مرصوف في بلاط، والصورة التُقطت بُعيد منتصف النهار في شهر مايو.",
    },
    travel: { en: "On foot, steep cobbled lanes", ar: "سيرًا على الأقدام، أزقّة مرصوفة شديدة الانحدار" },
    stops: [
      {
        place: "st-stephen",
        name: { en: "Bulgarian St. Stephen Church", ar: "كنيسة القديس ستيفان البلغارية" },
        localName: "Sveti Stefan Kilisesi",
        detail: {
          en: "A church of prefabricated cast iron. Its parts were made in Vienna, shipped here, and assembled on the shore by 1898.",
          ar: "كنيسة من الحديد المصبوب سابق التجهيز. صُنعت قطعها في فيينا ونُقلت بالسفن ورُكّبت على الشاطئ حتى اكتملت عام 1898.",
        },
        why: {
          en: "It faces the water, and the afternoon sun picks out the cast detail on the front.",
          ar: "واجهتها على الماء، وشمس العصر تُبرز تفاصيل الحديد المصبوب فيها.",
        },
      },
      {
        place: "phanar-college",
        name: { en: "Phanar Greek Orthodox College", ar: "المدرسة اليونانية الأرثوذكسية في الفنار" },
        localName: "Özel Fener Rum Lisesi",
        detail: {
          en: "A red brick building from the early 1880s that crowns the hill and is known locally as the Red School.",
          ar: "مبنى من الطوب الأحمر يعود إلى أوائل ثمانينيات القرن التاسع عشر، يعلو التلّ ويُعرف محليًا بالمدرسة الحمراء.",
        },
        why: {
          en: "The brick glows once the sun is past the ridge, and the climb is easier after the midday heat.",
          ar: "يتوهّج الطوب حين تتجاوز الشمس قمة التلّ، والصعود أهون بعد حرّ الظهيرة.",
        },
        note: {
          en: "A working school. See it from the street.",
          ar: "مدرسة ما زالت تعمل. شاهدها من الشارع.",
        },
      },
      {
        place: "kiremit-street",
        name: { en: "Kiremit Street", ar: "شارع كيرميت" },
        localName: "Kiremit Caddesi",
        detail: {
          en: "A sloping street of narrow bay fronted houses, each painted a different colour.",
          ar: "شارع منحدر فيه بيوت ضيّقة بشرفات بارزة، ولكل بيت لون مختلف.",
        },
        why: {
          en: "The fronts are in shade for much of the morning. In the afternoon the colour is lit from the side.",
          ar: "الواجهات في الظل معظم الصباح. بعد الظهر يأتيها الضوء من الجانب فيظهر اللون.",
        },
        note: {
          en: "People live here. Photograph the houses, not the windows.",
          ar: "البيوت مسكونة. صوّر الواجهات لا الشبابيك.",
        },
      },
    ],
    sources: [
      wiki("Bulgarian St. Stephen Church, Wikipedia", "Bulgarian_St._Stephen_Church"),
      wiki("Phanar Greek Orthodox College, Wikipedia", "Phanar_Greek_Orthodox_College"),
      wiki("Balat, Fatih, Wikipedia", "Balat,_Fatih"),
    ],
  },

  "istanbul-dusk": {
    city: "istanbul",
    time: "dusk",
    headline: { en: "Üsküdar watches the sun go down", ar: "أُسكُدار تودّع الشمس" },
    excerpt: {
      en: "From the Asian shore the sun sets behind the old city. Two small mosques by Sinan stand near the pier, and a tower on its own rock keeps the last of the light.",
      ar: "من الضفة الآسيوية تغرب الشمس خلف المدينة القديمة. قرب المرسى مسجدان صغيران من عمل سنان، وبرجٌ على صخرته يحتفظ بآخر الضوء.",
    },
    story: {
      en: [
        "Üsküdar faces west across the Bosphorus. That is the whole reason to be here at this hour: the domes and minarets of the historic peninsula become a single dark line, and the water in front of it turns copper.",
        "Take the ferry over, walk south along the shore road and sit on the steps at Salacak. Boats keep crossing in front of the tower until it is properly dark.",
      ],
      ar: [
        "أُسكُدار تواجه الغرب عبر البوسفور. وهذا كل سبب المجيء في هذه الساعة: قباب شبه الجزيرة التاريخية ومآذنها تصير خطًا داكنًا واحدًا، والماء أمامها بلون النحاس.",
        "اعبر بالعبّارة، وامشِ جنوبًا على طريق الشاطئ، واجلس على درجات سلاجق. تظل القوارب تعبر أمام البرج حتى يحلّ الظلام تمامًا.",
      ],
    },
    caption: {
      en: "The Maiden's Tower from the Üsküdar shore at 19:05 on a September evening, minutes before sunset.",
      ar: "برج الفتاة من شاطئ أُسكُدار في السابعة وخمس دقائق مساء يوم من سبتمبر، قبل الغروب بدقائق.",
    },
    travel: { en: "On foot along the shore road", ar: "سيرًا على طريق الشاطئ" },
    stops: [
      {
        place: "mihrimah-uskudar",
        name: { en: "Mihrimah Sultan Mosque", ar: "جامع مهرماه سلطان" },
        localName: "Mihrimah Sultan Camii",
        detail: {
          en: "Built by Mimar Sinan in the 1540s on a raised platform facing the ferry landing. It is also called the Pier Mosque.",
          ar: "بناه المعمار سنان في أربعينيات القرن السادس عشر على مصطبة مرتفعة تواجه مرسى العبّارات، ويُعرف أيضًا بجامع الإسكلة.",
        },
        why: {
          en: "You step off the ferry straight in front of it, with the low sun on the entrance side.",
          ar: "تنزل من العبّارة فتجده أمامك، والشمس المنخفضة على جهة مدخله.",
        },
        note: {
          en: "A working mosque. Visitors wait outside during prayer.",
          ar: "مسجد تُقام فيه الصلاة. ينتظر الزوّار في الخارج وقت الصلاة.",
        },
      },
      {
        place: "semsi-pasha",
        name: { en: "Şemsi Pasha Mosque", ar: "جامع شمسي باشا" },
        localName: "Şemsi Paşa Camii",
        detail: {
          en: "One of Sinan's smallest mosques, finished around 1580 and set right at the edge of the water.",
          ar: "من أصغر مساجد سنان، اكتمل نحو عام 1580 ويقوم على حافة الماء مباشرة.",
        },
        why: {
          en: "Its courtyard wall is the shoreline, so the evening light arrives off the Bosphorus.",
          ar: "سور فنائه هو الشاطئ نفسه، فيدخل ضوء المساء منعكسًا عن البوسفور.",
        },
      },
      {
        place: "maidens-tower",
        name: { en: "Maiden's Tower, from Salacak", ar: "برج الفتاة، من سلاجق" },
        localName: "Kız Kulesi",
        detail: {
          en: "A tower on an islet about 200 metres off the shore. The marker shows the tower. You watch it from the promenade.",
          ar: "برج على جزيرة صغيرة تبعد نحو 200 متر عن الشاطئ. العلامة على الخريطة عند البرج نفسه، وأنت تشاهده من الكورنيش.",
        },
        why: {
          en: "From here the sun drops behind the old city and the tower stands in front of it as a silhouette.",
          ar: "من هنا تنزل الشمس خلف المدينة القديمة، ويقف البرج أمامها ظلًّا داكنًا.",
        },
      },
    ],
    sources: [
      wiki("Mihrimah Sultan Mosque (Üsküdar), Wikipedia", "Mihrimah_Sultan_Mosque_(%C3%9Csk%C3%BCdar)"),
      wiki("Şemsi Pasha Mosque, Wikipedia", "%C5%9Eemsi_Pasha_Mosque"),
      wiki("Maiden's Tower, Wikipedia", "Maiden%27s_Tower"),
    ],
  },

  "cairo-dawn": {
    city: "cairo",
    time: "dawn",
    headline: { en: "Cairo before the shutters go up", ar: "القاهرة قبل أن تصحو الدكاكين" },
    excerpt: {
      en: "For an hour after the dawn prayer the old Fatimid street belongs to stone. Walk it from the northern gate while the shops are still shuttered and the domes are only outlines.",
      ar: "ساعةٌ بعد صلاة الفجر يكون فيها الشارع الفاطمي القديم ملكًا للحجر. امشِه من البوابة الشمالية والمحلات مغلقة والقباب مجرّد خطوط على السماء.",
    },
    story: {
      en: [
        "Al-Muizz Street runs through the middle of the walled Fatimid city. By mid morning it is a market. At first light it is a corridor of carved facades with almost nobody in it.",
        "This is an exterior walk. The monuments open later in the day, so look at gates, walls and minarets from the street and come back for the interiors.",
      ],
      ar: [
        "شارع المعز يشقّ قلب المدينة الفاطمية المسوّرة. قبل الظهر يصير سوقًا. ومع أول الضوء هو ممرّ من الواجهات المنقوشة يكاد يخلو من الناس.",
        "هذه جولة من الخارج. الآثار تفتح في وقت لاحق من النهار، فتأمّل البوابات والأسوار والمآذن من الشارع، وعُد لاحقًا لترى الداخل.",
      ],
    },
    caption: {
      en: "Rooftops and domes of Islamic Cairo at 04:38 on a May morning, a few minutes before sunrise.",
      ar: "أسطح القاهرة الإسلامية وقبابها في الرابعة وثمانٍ وثلاثين دقيقة فجر يوم من مايو، قبل الشروق بدقائق.",
    },
    travel: { en: "On foot, flat, one straight street", ar: "سيرًا على الأقدام، شارع واحد مستقيم ومستوٍ" },
    stops: [
      {
        place: "bab-al-futuh",
        name: { en: "Bab al-Futuh", ar: "باب الفتوح" },
        detail: {
          en: "The northern gate of Fatimid Cairo, built in 1087 with two rounded stone towers.",
          ar: "البوابة الشمالية للقاهرة الفاطمية، بُنيت عام 1087 ببرجين حجريين مستديرين.",
        },
        why: {
          en: "Enter the old city the way it was meant to be entered, before carts and deliveries fill the archway.",
          ar: "ادخل المدينة القديمة من حيث أُريد لها أن تُدخَل، قبل أن تملأ العربات والبضائع فتحة البوابة.",
        },
      },
      {
        place: "al-hakim",
        name: { en: "Mosque of al-Hakim", ar: "جامع الحاكم بأمر الله" },
        detail: {
          en: "Completed in 1013 against the northern wall. Its two minarets are wrapped in massive square stone bases.",
          ar: "اكتمل عام 1013 ملاصقًا للسور الشمالي. مئذنتاه محاطتان بقاعدتين حجريتين مربّعتين ضخمتين.",
        },
        why: {
          en: "The pale stone takes the first light, and the minarets show clearly above the wall from the street.",
          ar: "الحجر الفاتح يلتقط أول الضوء، والمئذنتان تظهران بوضوح فوق السور من الشارع.",
        },
        note: {
          en: "At this hour, see it from outside unless it is open for prayer.",
          ar: "في هذه الساعة شاهده من الخارج، إلا إذا كان مفتوحًا للصلاة.",
        },
      },
      {
        place: "qalawun",
        name: { en: "Qalawun complex", ar: "مجموعة السلطان قلاوون" },
        detail: {
          en: "A mausoleum, madrasa and hospital built together in 1284 and 1285, with a long street facade of tall arched recesses.",
          ar: "ضريح ومدرسة وبيمارستان بُنيت معًا في عامي 1284 و1285، بواجهة طويلة على الشارع من عقود عالية غائرة.",
        },
        why: {
          en: "With the stalls still closed you can step back far enough to see the whole facade at once.",
          ar: "والأكشاك مغلقة تستطيع أن تبتعد بما يكفي لترى الواجهة كلها مرة واحدة.",
        },
        note: {
          en: "Interiors open later in the day. This edition is the street view.",
          ar: "الداخل يُفتح في وقت لاحق من النهار. هذه النسخة للمشاهدة من الشارع.",
        },
      },
    ],
    sources: [
      wiki("Bab al-Futuh, Wikipedia", "Bab_al-Futuh"),
      wiki("Al-Hakim Mosque, Wikipedia", "Al-Hakim_Mosque"),
      wiki("Qalawun complex, Wikipedia", "Qalawun_complex"),
      { label: "Historic Cairo, UNESCO World Heritage Centre", url: "https://whc.unesco.org/en/list/89/" },
    ],
  },

  "cairo-afternoon": {
    city: "cairo",
    time: "afternoon",
    headline: { en: "Cairo in the afternoon shade", ar: "القاهرة في ضلّ العصر" },
    excerpt: {
      en: "When the streets are at their hottest, the city's oldest mosque offers long brick arcades and a courtyard the size of a field. Next door, two old houses keep the sun behind wooden screens.",
      ar: "حين يبلغ الحرّ ذروته في الشوارع، يقدّم أقدم مساجد المدينة أروقة طويلة من الطوب وصحنًا بحجم حقل. وبجواره بيتان قديمان يحجبان الشمس خلف المشربيات.",
    },
    story: {
      en: [
        "Cairo has been building against the sun for more than a thousand years. Arcades, thick walls and screened windows are all answers to the same afternoon.",
        "The three stops sit within a short walk of each other south of the Citadel. Move slowly, stay under cover where the buildings offer it, and save the open square for last.",
      ],
      ar: [
        "القاهرة تبني في مواجهة الشمس منذ أكثر من ألف عام. الأروقة والجدران السميكة والمشربيات كلها إجابات عن العصرية نفسها.",
        "المحطات الثلاث متقاربة جنوب القلعة. تحرّك على مهل، وابقَ تحت السقف حيث تتيحه المباني، واترك الميدان المكشوف للآخر.",
      ],
    },
    caption: {
      en: "The spiral minaret and courtyard arcades of the Mosque of Ibn Tulun at 14:09 on an April afternoon.",
      ar: "المئذنة الملوية وأروقة الصحن في جامع أحمد بن طولون في الثانية وتسع دقائق بعد ظهر يوم من أبريل.",
    },
    travel: { en: "On foot, with shade at every stop", ar: "سيرًا على الأقدام، والظل في كل محطة" },
    stops: [
      {
        place: "ibn-tulun",
        name: { en: "Mosque of Ibn Tulun", ar: "جامع أحمد بن طولون" },
        detail: {
          en: "Built between 876 and 879 and the largest mosque in Cairo by area. Its minaret has an outside spiral stair.",
          ar: "بُني بين عامي 876 و879 وهو أكبر مساجد القاهرة مساحة. لمئذنته سلّم حلزوني من الخارج.",
        },
        why: {
          en: "Arcades run around all four sides of the courtyard, so there is always a shaded side to walk.",
          ar: "الأروقة تحيط بالصحن من جهاته الأربع، فهناك دائمًا جانب مظلّل تمشي فيه.",
        },
      },
      {
        place: "gayer-anderson",
        name: { en: "Gayer-Anderson Museum", ar: "متحف جاير أندرسون" },
        detail: {
          en: "Two houses from the 16th and 17th centuries joined by a bridge, built against the mosque's outer wall.",
          ar: "بيتان من القرنين السادس عشر والسابع عشر يصل بينهما جسر، ملاصقان للسور الخارجي للجامع. ويُعرف أيضًا ببيت الكريتلية.",
        },
        why: {
          en: "The rooms are lit through mashrabiya screens, which is exactly how they were designed to be used at this hour.",
          ar: "الغرف تُضاء من خلال المشربيات، وهكذا بالضبط صُمّمت لتُستعمل في هذه الساعة.",
        },
      },
      {
        place: "sultan-hassan",
        name: { en: "Mosque-Madrasa of Sultan Hassan", ar: "مسجد ومدرسة السلطان حسن" },
        detail: {
          en: "Built between 1356 and 1363 below the Citadel, with one of the tallest entrance portals in the city.",
          ar: "بُني بين عامي 1356 و1363 أسفل القلعة، وله واحد من أعلى المداخل في المدينة.",
        },
        why: {
          en: "By late afternoon the high walls throw shade across the lane between this mosque and its neighbour, al-Rifa'i.",
          ar: "مع آخر العصر تُلقي الجدران العالية ظلها على الممرّ بين هذا المسجد وجاره مسجد الرفاعي.",
        },
      },
    ],
    sources: [
      wiki("Mosque of Ibn Tulun, Wikipedia", "Mosque_of_Ibn_Tulun"),
      wiki("Gayer-Anderson Museum, Wikipedia", "Gayer-Anderson_Museum"),
      wiki("Mosque-Madrasa of Sultan Hasan, Wikipedia", "Mosque-Madrasa_of_Sultan_Hasan"),
    ],
  },

  "cairo-dusk": {
    city: "cairo",
    time: "dusk",
    headline: { en: "A hill that watches Cairo turn gold", ar: "تلٌّ يرى القاهرة وهي تذهَّب" },
    excerpt: {
      en: "Al-Azhar Park was a rubbish mound for centuries. Now its hilltop looks straight at the Citadel and the minarets of Sultan Hassan, and the haze does the rest.",
      ar: "كانت حديقة الأزهر تلًّا من الردم لقرون. اليوم تطلّ قمتها مباشرة على القلعة ومآذن السلطان حسن، والغبار العالق في الهواء يكمل المشهد.",
    },
    story: {
      en: [
        "The park opened in 2005 on the eastern edge of the old city. Clearing the mound uncovered a long stretch of the 12th century Ayyubid wall, which now runs along its western side.",
        "Enter from Salah Salem Street, climb to the lookout first, then follow the wall and finish beside the lake as the lights come on. Everything is inside the park, which charges an entry fee.",
      ],
      ar: [
        "افتُتحت الحديقة عام 2005 على الطرف الشرقي للمدينة القديمة. وكشفت إزالة التلّ عن جزء طويل من السور الأيوبي الذي يعود إلى القرن الثاني عشر، وهو يمتد الآن على جانبها الغربي.",
        "ادخل من شارع صلاح سالم، واصعد أولًا إلى المطلّ، ثم امشِ بمحاذاة السور واختم عند البحيرة مع إضاءة الأنوار. كل المحطات داخل الحديقة، والدخول إليها بتذكرة.",
      ],
    },
    caption: {
      en: "The Citadel and the minarets of Sultan Hassan from the top of Al-Azhar Park at sunset, in late November.",
      ar: "القلعة ومآذن السلطان حسن من أعلى حديقة الأزهر عند الغروب، في أواخر نوفمبر.",
    },
    travel: { en: "On foot inside the park, gentle paths", ar: "سيرًا داخل الحديقة، ممرّات هادئة الانحدار" },
    stops: [
      {
        place: "azhar-hill",
        name: { en: "Hilltop lookout", ar: "مطلّ قمة التلّ" },
        detail: {
          en: "The highest ground in the park, on a mound of debris that built up over some five hundred years.",
          ar: "أعلى نقطة في الحديقة، فوق تلّ من الردم تراكم على مدى نحو خمسمئة عام.",
        },
        why: {
          en: "The sun sets behind the old city from here, so the Citadel and the minarets become outlines.",
          ar: "الشمس تغرب خلف المدينة القديمة من هذه النقطة، فتتحوّل القلعة والمآذن إلى خطوط.",
        },
      },
      {
        place: "ayyubid-wall",
        name: { en: "Ayyubid wall", ar: "السور الأيوبي" },
        detail: {
          en: "A conserved length of the 12th century city wall, which came out of the debris when the ground was graded for the park.",
          ar: "جزء مرمَّم من سور المدينة يعود إلى القرن الثاني عشر، ظهر من تحت الردم عند تسوية الأرض لإنشاء الحديقة.",
        },
        why: {
          en: "The low light runs along the stone and shows every course of it.",
          ar: "الضوء المنخفض ينساب على الحجر فيُظهر مداميكه واحدًا واحدًا.",
        },
      },
      {
        place: "azhar-lake",
        name: { en: "Lakeside pavilion", ar: "استراحة البحيرة" },
        detail: {
          en: "A café pavilion on the lake at the southern end of the park.",
          ar: "استراحة ومقهى على البحيرة في الطرف الجنوبي للحديقة.",
        },
        why: {
          en: "Sit here for the last light on the water and the call to prayer rising from Darb al-Ahmar below.",
          ar: "اجلس هنا لآخر ضوء على الماء، والأذان يرتفع من الدرب الأحمر في الأسفل.",
        },
      },
    ],
    sources: [
      wiki("Al-Azhar Park, Wikipedia", "Al-Azhar_Park"),
      { label: "Cultural development in Egypt, Aga Khan Development Network", url: "https://the.akdn/en/where-we-work/middle-east/egypt/cultural-development-egypt" },
    ],
  },

  "siwa-dawn": {
    city: "siwa",
    time: "dawn",
    headline: { en: "Siwa wakes on walls of salt", ar: "سيوة تصحو على جدران الملح" },
    excerpt: {
      en: "The old town of Shali was built from salt and mud, and rain has been taking it apart for a century. Climb it in the cold before sunrise and watch the palm groves appear below.",
      ar: "بُنيت شالي القديمة من الملح والطين، والمطر يفكّكها منذ قرن. اصعدها في برد ما قبل الشروق وشاهد غابات النخيل تظهر تحتك.",
    },
    story: {
      en: [
        "Siwa lies in a depression near the Libyan border, a long drive across open desert from the coast. The oasis is quiet at any hour. At dawn it is silent.",
        "Start on the ruined hill in the middle of town, then go north to the Mountain of the Dead, where the tombs are cut into the rock and the whole oasis is visible in one turn of the head.",
      ],
      ar: [
        "تقع سيوة في منخفض قرب الحدود الليبية، بعد طريق طويل في الصحراء المفتوحة من الساحل. الواحة هادئة في كل ساعة. وعند الفجر صامتة.",
        "ابدأ من التلّ المتهدّم في وسط البلدة، ثم اتجه شمالًا إلى جبل الموتى، حيث المقابر منحوتة في الصخر والواحة كلها تُرى بالتفاتة واحدة.",
      ],
    },
    caption: {
      en: "The kershef walls of Shali at 06:53 on a December morning, with the town and palm groves behind.",
      ar: "جدران الكرشيف في شالي في السادسة وثلاث وخمسين دقيقة صباح يوم من ديسمبر، وخلفها البلدة وغابات النخيل.",
    },
    travel: { en: "On foot or by bicycle, about fifteen minutes apart", ar: "سيرًا أو بالدرّاجة، بينهما نحو ربع ساعة" },
    stops: [
      {
        place: "shali",
        name: { en: "Shali fortress", ar: "قلعة شالي" },
        detail: {
          en: "Siwa's original town, founded in the early 13th century and built of kershef, a mix of salt and mud brick. Three days of heavy rain in 1926 damaged it and people moved to the plain below.",
          ar: "بلدة سيوة الأصلية، تأسست في أوائل القرن الثالث عشر وبُنيت بالكرشيف، وهو خليط من الملح والطوب الطيني. ثلاثة أيام من المطر الغزير عام 1926 أضرّت بها فانتقل أهلها إلى السهل تحتها.",
        },
        why: {
          en: "From the top you face east, and the first sun rakes across the melted walls and shows their texture.",
          ar: "من القمة تواجه الشرق، وأول الشمس يمرّ على الجدران الذائبة فيُظهر ملمسها.",
        },
        note: {
          en: "Paths are uneven and unlit. Take a light and watch your footing.",
          ar: "الممرّات غير مستوية وغير مضاءة. خذ معك كشّافًا وانتبه لخطواتك.",
        },
      },
      {
        place: "gebel-al-mawta",
        name: { en: "Mountain of the Dead", ar: "جبل الموتى" },
        detail: {
          en: "A limestone hill with many rock cut tombs, most of them from the Ptolemaic and Roman periods.",
          ar: "تلّ من الحجر الجيري فيه مقابر كثيرة منحوتة في الصخر، أغلبها من العصرين البطلمي والروماني.",
        },
        why: {
          en: "The morning air is clear and the low sun picks out the tomb openings across the whole slope.",
          ar: "هواء الصباح صافٍ، والشمس المنخفضة تُظهر فتحات المقابر على المنحدر كله.",
        },
        note: {
          en: "The tombs keep visiting hours, so the climb and the painted chambers may not be open this early. Ask in town the day before.",
          ar: "للمقابر مواعيد زيارة، فقد لا يكون الصعود ولا الحجرات الملوّنة متاحًا في هذا الوقت المبكر. اسأل في البلدة قبلها بيوم.",
        },
      },
    ],
    sources: [
      wiki("Siwa Oasis, Wikipedia", "Siwa_Oasis"),
      siwaGuide,
    ],
  },

  "siwa-afternoon": {
    city: "siwa",
    time: "afternoon",
    headline: { en: "From the oracle to the spring", ar: "من معبد الوحي إلى العين" },
    excerpt: {
      en: "Alexander came to this hill in 331 BC to ask a question. The ruin is still there, and a short ride through the palms ends at a round stone pool where the water never stops rising.",
      ar: "جاء الإسكندر إلى هذا التلّ عام 331 قبل الميلاد ليسأل سؤالًا. الأطلال ما زالت في مكانها، ومشوار قصير بين النخيل ينتهي عند حوض حجري مستدير لا يتوقف ماؤه عن الصعود.",
    },
    story: {
      en: [
        "East of the town the palm gardens close in and the road narrows to a lane. Two temples of Amun stand here within a few minutes of each other, and the spring lies just beyond them.",
        "Do the ruins first, while you still have the energy, and arrive at the water in the heat of the afternoon. People from the town swim here too.",
      ],
      ar: [
        "شرق البلدة تتقارب حدائق النخيل ويضيق الطريق حتى يصير دربًا. هنا معبدان لآمون بينهما دقائق، والعين بعدهما بقليل.",
        "ابدأ بالأطلال ما دام فيك نشاط، وصِل إلى الماء في حرّ العصر. وأهل البلدة يسبحون فيها أيضًا.",
      ],
    },
    caption: {
      en: "Cleopatra's Spring among the palm gardens east of Siwa, photographed from above at 13:17 in August.",
      ar: "عين كليوباترا وسط حدائق النخيل شرق سيوة، والصورة من أعلى في الواحدة وسبع عشرة دقيقة ظهرًا في أغسطس.",
    },
    travel: { en: "By bicycle or tuk-tuk through the palm gardens", ar: "بالدرّاجة أو التوك توك بين حدائق النخيل" },
    stops: [
      {
        place: "oracle-temple",
        name: { en: "Temple of the Oracle", ar: "معبد الوحي" },
        detail: {
          en: "A temple of Amun on the hill of Aghurmi, built perhaps in the 6th century BC. Alexander the Great came to its oracle in 331 BC.",
          ar: "معبد لآمون فوق تلّ أغورمي، يُرجَّح أنه بُني في القرن السادس قبل الميلاد. قصد الإسكندر الأكبر وحيه عام 331 قبل الميلاد.",
        },
        why: {
          en: "The rock stands above the palms, so the breeze reaches it when the gardens below are still.",
          ar: "الصخرة أعلى من النخيل، فيصلها النسيم حين يسكن الهواء في الحدائق تحتها.",
        },
      },
      {
        place: "umm-ubayda",
        name: { en: "Temple of Umm Ubayda", ar: "معبد أم عبيدة" },
        detail: {
          en: "A second temple of Amun, probably built under Nectanebo around 380 BC. It was blown up for its stone in 1897, and one wall still stands among large fragments.",
          ar: "معبد ثانٍ لآمون، يُرجَّح أنه بُني في عهد نختنبو نحو عام 380 قبل الميلاد. فُجِّر عام 1897 لأخذ أحجاره، وما زال جدار واحد قائمًا بين كتل كبيرة.",
        },
        why: {
          en: "It is on the lane between the oracle and the spring, so it adds no distance in the heat.",
          ar: "يقع على الدرب بين معبد الوحي والعين، فلا يزيد المسافة في الحرّ.",
        },
      },
      {
        place: "cleopatra-spring",
        name: { en: "Cleopatra's Spring", ar: "عين كليوباترا" },
        detail: {
          en: "A natural spring that feeds a round stone pool, also known as the Pool of the Sun. Locals and visitors swim in it.",
          ar: "عين طبيعية تغذّي حوضًا حجريًا مستديرًا، وتُعرف أيضًا بعين الشمس. يسبح فيها أهل البلدة والزوّار.",
        },
        why: {
          en: "The afternoon heat is the reason to get in the water, and the palms around the pool give real shade.",
          ar: "حرّ العصر هو ما يدعو إلى النزول في الماء، والنخيل حول الحوض يعطي ظلًّا حقيقيًا.",
        },
        note: {
          en: "A public pool in a conservative town. Dress modestly to swim.",
          ar: "حوض عام في بلدة محافظة. التزم بلباس محتشم عند السباحة.",
        },
      },
    ],
    sources: [
      wiki("Siwa Oasis, Wikipedia", "Siwa_Oasis"),
      siwaGuide,
    ],
  },

  "siwa-dusk": {
    city: "siwa",
    time: "dusk",
    headline: { en: "The last light in Siwa", ar: "آخر ضَوّ في سيوة" },
    excerpt: {
      en: "West of the town the road ends at a palm island on a salt lake. An old wooden jetty points at the flat mountain on the horizon, and the water goes pale before the sky does.",
      ar: "غرب البلدة ينتهي الطريق عند جزيرة نخيل على بحيرة مالحة. مرسى خشبي قديم يشير إلى الجبل المسطّح في الأفق، والماء يشحب قبل أن تشحب السماء.",
    },
    story: {
      en: [
        "Evening in Siwa has an order. First the mud walls of Shali turn gold, then people drift west to the lake, and by the time the sun is gone the only sound is water moving under the boards.",
        "See the fortress in the last direct sun, then leave in good time. The island is several kilometres out and the road back is dark.",
      ],
      ar: [
        "للمساء في سيوة ترتيب. أولًا تذهَّب جدران شالي الطينية، ثم يتجه الناس غربًا إلى البحيرة، وحين تغيب الشمس لا يبقى إلا صوت الماء تحت الألواح.",
        "شاهد القلعة في آخر شمس مباشرة، ثم تحرّك في وقت كافٍ. الجزيرة على بعد كيلومترات وطريق العودة مظلم.",
      ],
    },
    caption: {
      en: "The jetty at Fatnas Island on Lake Siwa at 19:09 on an April evening, after sunset.",
      ar: "المرسى الخشبي في جزيرة فطناس على بحيرة سيوة في السابعة وتسع دقائق مساء يوم من أبريل، بعد الغروب.",
    },
    travel: { en: "By bicycle or tuk-tuk, on the road west of town", ar: "بالدرّاجة أو التوك توك، على الطريق غرب البلدة" },
    stops: [
      {
        place: "shali",
        name: { en: "Shali fortress", ar: "قلعة شالي" },
        detail: {
          en: "The salt and mud town on its hill in the centre of Siwa, the main settlement of the oasis until the 1920s.",
          ar: "بلدة الملح والطين على تلّها في وسط سيوة، وكانت المستقرّ الرئيسي للواحة حتى عشرينيات القرن العشرين.",
        },
        why: {
          en: "The west faces catch the last direct sun, and the kershef turns from grey to gold for a few minutes.",
          ar: "الواجهات الغربية تلتقط آخر شمس مباشرة، فيتحوّل الكرشيف من الرمادي إلى الذهبي لدقائق.",
        },
      },
      {
        place: "fatnas",
        name: { en: "Fatnas Island", ar: "جزيرة فطناس" },
        detail: {
          en: "A palm covered island in Lake Siwa, now joined to the shore because the lake has silted up.",
          ar: "جزيرة يكسوها النخيل في بحيرة سيوة، صارت متصلة بالشاطئ بعد أن ترسّب الطمي في البحيرة.",
        },
        why: {
          en: "The lake lies to the west, so the sun sets over open water and the mesa beyond it.",
          ar: "البحيرة في جهة الغرب، فتغرب الشمس على ماء مفتوح والجبل المسطّح خلفه.",
        },
        note: {
          en: "Bring a light for the ride back.",
          ar: "خذ معك كشّافًا لطريق العودة.",
        },
      },
    ],
    sources: [
      wiki("Siwa Oasis, Wikipedia", "Siwa_Oasis"),
      siwaGuide,
    ],
  },
};

export const editionKey = (city: CityId, time: TimeId): EditionKey => `${city}-${time}`;
export const getEdition = (city: CityId, time: TimeId): Edition => editions[editionKey(city, time)];
