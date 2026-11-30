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
        title: "The scroll is the clock",
        body: [
          "On the opening page the photograph sits inside a round window that rises and crosses the city's name like the sun. Scrolling moves the day forward: dawn, then afternoon, then dusk, and at the end the window opens to fill the screen. The address in the browser follows the hour under the scroll, so a shared link opens at the same moment.",
          "Every hour is also one press away. The motion is GSAP with ScrollTrigger, loaded after the first paint, and with reduced motion switched on the scene stays still. On a route the line on the map draws itself as the stops scroll past.",
        ],
      },
      {
        title: "Two languages, one layout",
        body: [
          "English display type is Bricolage Grotesque, set narrow and heavy for the city names. Arabic uses Readex Pro for headlines and IBM Plex Sans Arabic for reading, so both scripts carry the same weight on the page instead of one looking borrowed.",
          "Arabic pages mirror the whole layout, including the path of the sun, the order of the stops and the direction of every arrow. Each photograph has two crops, one for wide screens and one for phones, so the subject stays in frame at any size.",
        ],
      },
    ],
    shots: {
      desktop: "The opening on a 1440 pixel screen, in English.",
      phone: "The opening on a 390 pixel phone, in Arabic.",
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
        title: "التمرير هو الساعة",
        body: [
          "في الصفحة الأولى تجلس الصورة داخل نافذة مستديرة ترتفع وتعبر اسم المدينة كالشمس. والنزول في الصفحة يُقدّم النهار: الفجر ثم العصر ثم الغروب، وفي النهاية تنفتح النافذة لتملأ الشاشة. وعنوان الصفحة في المتصفح يتبع الساعة التي وصل إليها التمرير، فيفتح الرابط المُشارَك على اللحظة نفسها.",
          "وكل ساعة على بُعد ضغطة واحدة أيضًا. الحركة مكتوبة بمكتبة GSAP مع ScrollTrigger وتُحمَّل بعد ظهور الصفحة، ومع تفعيل تقليل الحركة تبقى الصفحة ساكنة. وفي صفحة المسار يرسم الخط نفسه على الخريطة مع مرور المحطات.",
        ],
      },
      {
        title: "لغتان وتصميم واحد",
        body: [
          "العناوين الإنجليزية بخط Bricolage Grotesque، ضيّقًا وثقيلًا لأسماء المدن. والعربية بخط Readex Pro للعناوين و IBM Plex Sans Arabic للقراءة، فيحمل الخطّان الوزن نفسه على الصفحة ولا يبدو أحدهما مستعارًا.",
          "الصفحات العربية تعكس التصميم كله، ومعه مسار الشمس وترتيب المحطات واتجاه كل سهم. ولكل صورة قصّتان، واحدة للشاشات الواسعة وواحدة للهواتف، فيبقى موضوعها داخل الإطار في كل مقاس.",
        ],
      },
    ],
    shots: {
      desktop: "الصفحة الأولى على شاشة بعرض 1440 بكسل، بالإنجليزية.",
      phone: "الصفحة الأولى على هاتف بعرض 390 بكسل، بالعربية.",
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

