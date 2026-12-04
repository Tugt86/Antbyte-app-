# تعليمات لـ Manus: تحويل Antbyte إلى APK

هذا مشروع Capacitor 6 (واجهة HTML/JS ثابتة داخل `www/`). المطلوب: ملف **APK** يعمل على أندرويد.

الخطوات:
1. `npm install`
2. `npx cap add android`
3. توليد الأيقونات وشاشة البداية من مجلد `resources/`:
   `npx @capacitor/assets generate --android`
4. `npx cap sync android`
5. في `android/app/src/main/AndroidManifest.xml` تأكد من وجود:
   `<uses-permission android:name="android.permission.INTERNET" />`
   وأضف داخل وسم `<application>` الخاصية `android:usesCleartextTraffic="false"`.
6. البناء: `cd android && ./gradlew assembleRelease` (أو `assembleDebug` للتجربة)
   ووقّع الـ APK بمفتاح (keystore) جديد إن كان release.
7. أرسل لي ملف الـ APK الناتج.

ملاحظات:
- لا تعدّل محتوى `www/`. رابط الخادم موجود في `www/config.js`.
- اسم الحزمة: `com.antbyte.app`، واتجاه الشاشة: عمودي.
- زر الرجوع في أندرويد يعتمد على إضافة @capacitor/app (موجودة في package.json)، فلا تحذفها ونفّذ `npx cap sync android` بعد التثبيت.
