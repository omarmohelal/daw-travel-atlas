/** Shown only for the instant before the forward, or if the browser blocks it. Plain links, relative on purpose. */
export default function Root() {
  return (
    <p>
      <a href="en/">DAW, the atlas in English</a>
      {" · "}
      <a href="ar/" lang="ar" dir="rtl">
        ضَوّ، الأطلس بالعربية
      </a>
    </p>
  );
}
