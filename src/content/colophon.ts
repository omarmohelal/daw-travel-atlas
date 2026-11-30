import type { Locale } from "./types";

interface Colophon {
  role: string;
  caseStudy: { title: string; body: string[] }[];
  shots: { desktop: string; phone: string };
  photoNote: string;
  dataNotes: string[];
}

/* Portfolio commentary lives only here, away from the traveler's journey. */
export const colophon: Record<Locale, Colophon> = {
  en: {
    role: "Concept, editorial structure, interface design and frontend build. Built with Next.js, TypeScript and plain CSS custom properties.",
    caseStudy: [
      {
        title: "The problem",
        body: [
          "Travel sites describe a place as if it were the same all day. It is not. A street that is empty and gold at six is a traffic jam at eleven, and the advice that matters most is when to be where.",
          "DAW had to make that idea obvious in a few seconds, in two languages that read in opposite directions, on a phone held in daylight.",
        ],
      },
      {
        title: "Why time of day became the organising idea",
        body: [
          "Sorting by destination alone produced the usual list of sights. Sorting by hour forced every edition to answer a harder question: why here, why now. That question gave each route its reason and kept each one short enough to finish.",
          "So the main control is a three part time switch, and one change moves everything at once: the photograph, the headline, the route and the address in the browser. Each photograph was checked against its recorded capture time or its description before it was allowed to stand for an hour.",
        ],
      },
      {
        title: "One tradeoff, for phones and for Arabic",
        body: [
          "On desktop the headline sits beside the photograph. On a phone it moves below the picture onto paper, and the picture gets its own taller crop. That costs a little drama, but the subject stays visible and the type stays readable in sunlight.",
          "Arabic display type was the other cost. Aref Ruqaa has tall marks and deep bowls, so Arabic headlines run smaller with far more line height than the English serif, and they wrap sooner. The layout reserves that height in both languages so nothing jumps when the time changes.",
        ],
      },
    ],
    shots: {
      desktop: "The atlas on a 1440 pixel screen, Istanbul at dawn, in English.",
      phone: "The same edition on a 390 pixel phone, in Arabic.",
    },
    photoNote:
      "All nine photographs come from Wikimedia Commons. Each was cropped twice, once for wide screens and once for phones, and is otherwise unaltered. Capture times in the captions come from the files' own metadata where it exists.",
    dataNotes: [
      "Stop coordinates were looked up on OpenStreetMap and are stored with the name OpenStreetMap returned.",
      "Route maps are built from OpenStreetMap tiles. Map data © OpenStreetMap contributors, available under the Open Database Licence.",
      "Distances are straight line figures computed from those coordinates and rounded. They are not walking distances.",
      "Historical facts are limited to what the pages below state. Prices and opening hours are left out because they change.",
    ],
  },
  ar: {
    role: "الفكرة والبناء التحريري وتصميم الواجهة وتنفيذها. بُني المشروع بـ Next.js و TypeScript و CSS بمتغيّرات مخصّصة.",
    caseStudy: [
      {
        title: "المشكلة",
        body: [
          "مواقع السفر تصف المكان كأنه واحد طوال اليوم. وهو ليس كذلك. الشارع الخالي الذهبي في السادسة صباحًا يصير زحامًا في الحادية عشرة، وأهم نصيحة هي متى تكون وأين.",
          "كان على ضَوّ أن يوصل هذه الفكرة في ثوانٍ، بلغتين تُقرآن في اتجاهين متعاكسين، وعلى هاتف في ضوء النهار.",
        ],
      },
      {
        title: "لماذا صارت ساعة النهار أساس الترتيب",
        body: [
          "الترتيب حسب الوجهة وحدها أنتج قائمة المعالم المعتادة. أما الترتيب حسب الساعة ففرض على كل نسخة سؤالًا أصعب: لماذا هنا، ولماذا الآن. هذا السؤال أعطى كل مسار سببه، وأبقاه قصيرًا يمكن إتمامه.",
          "لذلك فالتحكّم الرئيسي مفتاح للوقت من ثلاثة أجزاء، وتغيير واحد يحرّك كل شيء معًا: الصورة والعنوان والمسار وعنوان الصفحة في المتصفح. وكل صورة رُوجعت على وقت التقاطها المسجَّل أو على وصفها قبل أن تمثّل ساعة بعينها.",
        ],
      },
      {
        title: "تنازل واحد، من أجل الهاتف والعربية",
        body: [
          "على الشاشات الواسعة يقف العنوان بجوار الصورة. على الهاتف ينزل تحتها على الورق، وتأخذ الصورة قصّة أطول خاصة بها. نخسر شيئًا من الدراما، لكن يبقى موضوع الصورة ظاهرًا والخط مقروءًا تحت الشمس.",
          "والخط العربي للعناوين كان الثمن الآخر. خط عارف رقعة له حركات عالية وأحواض عميقة، فتأتي العناوين العربية أصغر وبتباعد أسطر أكبر كثيرًا من الخط الإنجليزي، وتنكسر أسطرها أسرع. والتصميم يحجز هذا الارتفاع في اللغتين حتى لا يقفز شيء عند تغيير الوقت.",
        ],
      },
    ],
    shots: {
      desktop: "الأطلس على شاشة بعرض 1440 بكسل، إسطنبول عند الفجر، بالإنجليزية.",
      phone: "النسخة نفسها على هاتف بعرض 390 بكسل، بالعربية.",
    },
    photoNote:
      "الصور التسع كلها من ويكيميديا كومنز. قُصّت كل صورة مرتين، مرة للشاشات الواسعة ومرة للهواتف، ولم تُعدَّل بغير ذلك. وأوقات الالتقاط المذكورة في التعليقات مأخوذة من بيانات الملفات نفسها حيث توجد.",
    dataNotes: [
      "إحداثيات المحطات مأخوذة من OpenStreetMap ومحفوظة مع الاسم الذي أعاده.",
      "خرائط المسارات مبنية من بلاطات OpenStreetMap. بيانات الخريطة © المساهمون في OpenStreetMap، ومتاحة برخصة قاعدة البيانات المفتوحة.",
      "المسافات محسوبة على خط مستقيم من تلك الإحداثيات ومقرَّبة. وليست مسافات سير.",
      "المعلومات التاريخية مقصورة على ما تذكره الصفحات أدناه. الأسعار ومواعيد الفتح غير مذكورة لأنها تتغيّر.",
    ],
  },
};

/** Shown only in the Light Table art direction: how that direction was arrived at. */
export const tableStudy = {
  en: {
    title: "How the Light Table direction was made",
    body: [
      "This fifth direction started from eleven studied references: template previews and live travel sites, each opened, scrolled and operated before anything was drawn. Three openings were then built with the real photographs and copy, a cinematic one, a magazine one and a gallery, and compared in the browser at desktop and phone sizes.",
      "The gallery won because it shows the idea of the atlas at a glance: three cities down, three hours across, nine photographs on one table. Pick any slide and the featured photograph, the headline and the route follow. Nothing was copied from the references. They supplied proportions, rhythm and a standard of finish.",
    ],
  },
  ar: {
    title: "كيف صُنع تصميم طاولة الضوء",
    body: [
      "بدأ هذا التصميم الخامس من أحد عشر مرجعًا مدروسًا: قوالب ومواقع سفر حيّة، فُتح كل منها وجُرّب قبل رسم أي شيء. ثم بُنيت ثلاث افتتاحيات بالصور والنصوص الحقيقية، واحدة سينمائية وواحدة كمجلة وواحدة كمعرض، وقورنت في المتصفح على الشاشة الكبيرة والهاتف.",
      "فاز المعرض لأنه يُظهر فكرة الأطلس في نظرة واحدة: ثلاث مدن في الصفوف، وثلاث ساعات في الأعمدة، وتسع صور على طاولة واحدة. اختر أي صورة فتتبعها الصورة الكبيرة والعنوان والمسار. لم يُنسخ شيء من المراجع، وإنما أُخذت منها النِّسب والإيقاع ومستوى الإتقان.",
    ],
  },
} as const;

/** Shown only in the Day art direction: how the scroll became the time of day. */
export const dayStudy = {
  en: {
    title: "How the Day direction was made",
    body: [
      "The sixth direction answers one criticism of the first five: they stood still. Here the scroll is the clock. The photograph sits inside a round window that rises and crosses the city name like the sun, the picture changes from dawn to afternoon to dusk as you go, and at the end the window opens to fill the screen. The address in the browser follows the hour under the scroll, so a shared link opens at the same moment.",
      "Three moving openings were built and recorded before this one was chosen. The motion is GSAP with ScrollTrigger, loaded after the first paint, with eased wheel scrolling on desktop only. On a route the line on the map draws itself as the stops scroll past. With reduced motion switched on the scene stays still and every hour is still one press away.",
    ],
  },
  ar: {
    title: "كيف صُنع تصميم اليوم",
    body: [
      "يجيب هذا التصميم السادس عن ملاحظة واحدة على الخمسة السابقة: أنها ثابتة. هنا التمرير هو الساعة. الصورة داخل نافذة مستديرة ترتفع وتعبر اسم المدينة كالشمس، وتتبدل الصورة من الفجر إلى العصر إلى الغروب مع النزول، وفي النهاية تنفتح النافذة لتملأ الشاشة. وعنوان الصفحة في المتصفح يتبع الساعة التي وصل إليها التمرير، فيفتح الرابط المُشارَك على اللحظة نفسها.",
      "بُنيت ثلاث افتتاحيات متحركة وسُجّلت قبل اختيار هذه. الحركة مكتوبة بمكتبة GSAP مع ScrollTrigger وتُحمَّل بعد ظهور الصفحة، والتمرير الناعم يعمل على الحاسوب فقط. وفي صفحة المسار يرسم الخط نفسه على الخريطة مع مرور المحطات. ومع تفعيل تقليل الحركة تبقى الصفحة ساكنة وكل ساعة على بُعد ضغطة واحدة.",
    ],
  },
} as const;
