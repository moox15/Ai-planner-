# FAIT – مُولّد خطط التمرين بالذكاء الاصطناعي (Personalized AI Workout Plan Generator)

تطبيق ويب عربي متكامل (`RTL`) مصمم لوظيفة واحدة واضحة: جمع بيانات المتدرب وأهدافه ومعداته وتفضيلاته وإصاباته عبر استبيان من 7 خطوات، وإرسالها مباشرة إلى **Google Gemini API** عبر الخادم لتوليد خطة تمرين أسبوعية مخصصة وآمنة، ثم عرضها وحفظها محلياً في المتصفح عبر **IndexedDB**.

## المعمارية والالتزام التام بعدم وجود خطط بديلة (Zero-Fallback)

- **المحرك الوحيد للتوليد**: `Google Gemini API` من جهة الخادم (`server/geminiClient.ts`) باستخدام `@google/genai` ونموذج `gemini-3.5-flash-lite` مع استجابة JSON منظمة ومفحوصة صارماً عبر الخادم.
- **سياسة الصفر بدائل (Zero-Fallback Policy)**: لا يحتوي المشروع على أي مولد خطط محلي، أو قوالب جاهزة، أو استجابات وهمية، أو إعادة محاولة خفية. في حال تعذر الاتصال بـ Gemini أو رفضت بوابة السلامة المخرجات، تظهر رسالة خطأ واضحة مع الاحتفاظ بإجابات المتدرب وزر إعادة المحاولة يدوياً.
- **بوابة تحقق صارمة للسلامة (`shared/planValidator.ts`)**:
  - رفض أي خطة تتضمن تمريناً مستبعداً (`exercises_disliked` أو `exercises_to_avoid`).
  - رفض أي استخدام لمعدات غير متوفرة في اختيار المتدرب.
  - فرض الرفض الطبي الوقائي عند الإبلاغ عن ألم شديد أو حاد أو غير مفسر أو علامات خطورة عصبية، دون تشخيص طبي.
- **التخزين المحلي (`src/storage/savedPlansDb.ts`)**: حفظ الخطط المعتمدة محلياً في المتصفح عبر `IndexedDB` مع دعم العرض وإعادة التسمية والحذف.

## إعداد مفتاح Google Gemini API

1. افتح إعدادات المشروع في AI Studio: **Settings > Secrets**.
2. أضف المتغير `GEMINI_API_KEY` وضع مفتاح Google Gemini API الصالح الخاص بك.
3. يعمل الخادم على المنفذ `3000` دون الحاجة إلى كشف المفتاح في واجهة المتصفح أو إعداد رابط خادم خارجي.

## الأوامر الأساسية

- `npm run dev` — تشغيل خادم التطوير (Express + Vite على المنفذ `3000`)
- `npm test` — تشغيل اختبارات التحقق من السلامة والمصادقة (`tsx server/tests/validatorCheck.ts`)
- `npm run lint` — فحص الأنواع (`tsc --noEmit`)
- `npm run build` — بناء حزمة الإنتاج عبر Vite

 
## AI Nutrition Analysis

An independent nutrition-analysis screen is available from the main navigation. It accepts JPG, PNG, and WEBP meal photos (up to 8 MB), sends the image to the Express backend, and uses the configured Gemini API for food recognition and approximate portion/macronutrient estimates.

### Scope and limitations
- Nutrition analysis is separate from the workout-plan generation workflow.
- This implementation currently uses Gemini Vision. It does **not** claim to run PlateCalc's YOLOv8 weights or FoodSeg103 segmentation model.
- Image-only portion estimates are approximate. Hidden ingredients, cooking oil, exact mass, and overlapping foods cannot be established reliably from one photo.
- Users can edit food names, portions, and nutrient values before explicitly confirming.
- Confirmed meal history is stored in the current browser's localStorage only. It is not server-side account history or cross-device sync.
- Gemini credentials remain on the server.

Optional environment variable:
- `GEMINI_NUTRITION_MODEL` — model used for image analysis; defaults to `gemini-2.5-flash`.

Endpoint: `POST /api/nutrition/analyze-meal` with JSON fields `imageBase64` and `mimeType`.
