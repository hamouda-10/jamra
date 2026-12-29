(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const money = egp => `${Math.round(egp).toLocaleString('en-US')} ج.م`;
  const icon = name => `<svg class="i" aria-hidden="true"><use href="#${name}"/></svg>`;
  const normalize = s => String(s || '').replace(/[ً-ٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase().trim();
  const isBlend = src => src.endsWith('.webp');
  const arabicDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

  const categories = [
    ['الشاورما', 'assets/saj.webp'],
    ['البرغر', 'assets/smash.webp'],
    ['المشاوي', 'assets/kofta.jpg'],
    ['الوجبات', 'assets/familybox.jpg'],
    ['المقبلات', 'assets/cheesefries.jpg'],
    ['السلطات', 'assets/fattoush.webp'],
    ['المشروبات', 'assets/karkadeh.jpg'],
    ['الحلويات', 'assets/omali.jpg']
  ];

  // 64 Egyptian-priced products (8 per category), integer EGP.
  const rawProducts = [
    // 0: الشاورما (8)
    ['saj', 0, 'شاورما فراخ عَ الفحم', 110, 'فراخ متبّلة على طريقتنا، تومية ومخلّل، بلفّة صاج مقرمشة طالعة من عَ الفحم.', 'assets/saj.webp', 'الأكثر مبيعًا', true],
    ['sh-meat', 0, 'شاورما لحمة بالطحينة', 145, 'شرائح لحم بتلو مشوية مع بصل مشوي، بقدونس، بندورة وطحينة أصلية.', 'assets/shawarma.webp', 'جديد'],
    ['sh-saj-x', 0, 'شاورما صاج إكسترا تومية', 135, 'لفة صاج سوبر محشوة فراخ مشوية بزيادة مع طبقتين تومية كريمية ومخلّل خيار.', 'assets/saj.webp', 'مميز'],
    ['sh-spicy', 0, 'شاورما فراخ سبايسي', 120, 'شاورما فراخ عَ الفحم بصوص الفلفل المدخّن وهالبينو طازة لعشاق الحار.', 'assets/arabi.webp', 'حار'],
    ['sh-cheese', 0, 'شاورما فراخ بالجبنة', 140, 'لفة صاج محمّصة محشوة شاورما فراخ مع ميكس شيدر وموتزاريلا سايحة.', 'assets/shawarma.webp', 'الأكثر مبيعًا'],
    ['sh-mix', 0, 'شاورما ميكس فراخ ولحمة', 155, 'مزيج متوازن بين شاورما الفراخ المتبّلة واللحمة بالطحينة في عيش صاج محمّص.', 'assets/arabi.webp', ''],
    ['sh-kaiser', 0, 'شاورما كيزر بريوش', 115, 'شاورما فراخ أو لحمة متقدّمة جوه عيش بريوش طري مع تومية وخيار مخلّل.', 'assets/saj.webp', ''],
    ['sh-pome', 0, 'شاورما بدبس الرمّان', 150, 'لحمة مشوية مع صوص دبس الرمّان الأصلي، بصل بالسماق وورق بقدونس.', 'assets/shawarma.webp', 'خاص'],

    // 1: البرغر (8)
    ['smash', 1, 'برغر جمرة دبل', 215, 'طبقتين لحم بلدي سماش مع شيدر سايح، خس، بندورة وصوص جمرة بخبز البريوش.', 'assets/smash.webp', 'الأكثر مبيعًا', true],
    ['crunch', 1, 'برغر دجاج مقرمش', 175, 'فيليه فراخ مقرمش بخلطة التوابل، سلطة كول سلو وصوص مخلّل بخبز البريوش.', 'assets/crunch.webp', 'مميز'],
    ['bg-mush', 1, 'سماش مشروم سويس', 235, 'لحم بلدي مشوي مع صوص مشروم كريمي، جبنة سويسرية وبصل مكرمل.', 'assets/burger.webp', 'الأكثر مبيعًا'],
    ['bg-classic', 1, 'برغر كلاسيك تشارد', 165, 'قطعة لحم صافي 180جم عَ الفحم مع شيدر أمريكي، خيار مخلّل وكاتشب.', 'assets/smash.webp', ''],
    ['bg-spicy', 1, 'برغر زنجر حار', 185, 'صدور فراخ كرسبي متبّلة حار مع هالبينو وصوص شيبوتلي مدخّن.', 'assets/crunch.webp', 'حار'],
    ['bg-bbq', 1, 'سموكي باربيكيو برغر', 225, 'برغر لحم دبل مع حلقات بصل مقرمشة، جبنة شيدر وصوص باربيكيو مدخّن.', 'assets/burger.webp', 'جديد'],
    ['bg-triple', 1, 'تريبل تشيز سماش', 275, 'ثلاث طبقات لحم سماش مع ثلاث شرائح شيدر سايحة وصوص جمرة السري.', 'assets/smash.webp', 'خاص'],
    ['bg-grill', 1, 'برغر فراخ مشوية لايت', 170, 'صدور فراخ متبّلة مشوية عَ الفحم مع خس، طماطم وصوص زبادي بالنعنع.', 'assets/crunch.webp', 'خفيف'],

    // 2: المشاوي (8)
    ['mix', 2, 'مشاوي مشكّلة عَ الفحم', 420, 'شقف لحم، كباب، كفتة وشيش طاووق عَ الجمر مع بصل وبندورة مشوية وعيش.', 'assets/mix.webp', 'الأكثر مبيعًا', true],
    ['kofta', 2, 'كباب وكفتة مشوية', 340, 'أسياخ كفتة لحم بلدي وكباب متبّل عَ الفحم مع بقدونس، بصل بالسماق وطماطم مشوية.', 'assets/kofta.jpg', 'الأكثر مبيعًا'],
    ['tawook', 2, 'شيش طاووق متبّل', 260, 'قطع فراخ متبّلة بالزبادي والليمون مشوية عَ الجمر مع رز بسمتي وتومية.', 'assets/tawook.jpg', 'مميز'],
    ['arayes', 2, 'عرايس لحمة بلدي', 160, 'عيش بلدي محشي لحمة مفرومة مبهّرة وبقدونس محمّص عَ الفحم لحد القرمشة.', 'assets/arayes.webp', ''],
    ['gr-lamb', 2, 'ريش ضاني عَ الجمر', 490, 'ريش غنم متبّلة بالأعشاب والليمون مشوية على نار هادية مع رز مبهر.', 'assets/grill.webp', 'فاخر'],
    ['gr-kebab', 2, 'كفتة خشخاش بالصوص', 360, 'أسياخ كفتة مشوية مع صوص طماطم وفلفل مشوي حار خفيف وخبز طازة.', 'assets/kofta.jpg', 'حار'],
    ['gr-wings', 2, 'أجنحة فراخ عَ الفحم', 195, '8 قطع أجنحة متبّلة بخلطة البابريكا والليمون مشوية مع صوص تومية.', 'assets/tawook.jpg', ''],
    ['gr-arayes-ch', 2, 'عرايس لحمة بالجبنة', 185, 'عرايس لحمة بلدي متطعّمة بجبنة موتزاريلا سايحة وبهارات شامية.', 'assets/arayes.webp', 'جديد'],

    // 3: الوجبات (8)
    ['familybox', 3, 'بوكس العيلة المشاوي', 780, 'وليمة كاملة من شاورما فراخ ولحمة، كفتة، شيش طاووق، بطاطا، تومية، طحينة ومخلّل.', 'assets/familybox.jpg', 'عائلي', true],
    ['offer', 3, 'عرض أنا وإنت', 360, 'لفّتين شاورما عَ الفحم، بطاطا جمرة كبيرة وتومية، وكاستين ليمون ونعنع.', 'assets/offer.webp', 'عرض خاص'],
    ['chicken', 3, 'نص فرخة عَ الفحم', 245, 'نص فرخة متبّلة بالليمون والتوم مع رز مبهر، تومية، مخلّل وشريحة ليمون.', 'assets/chicken.webp', 'الأكثر مبيعًا'],
    ['arabi', 3, 'وجبة شاورما عربي', 195, '6 قطع شاورما فراخ محمّصة بالصاج مع بطاطا مقلية، تومية، كول سلو ومخلّل.', 'assets/arabi.webp', ''],
    ['ml-whole', 3, 'فرخة كاملة عَ الفحم', 440, 'فرخة كاملة متبّلة عَ الجمر مع طبق رز بسمتي عائلي وتومية وطحينة وعيش.', 'assets/chicken.webp', 'عائلي'],
    ['ml-arabi-d', 3, 'عربي دبل ميكس', 285, '12 قطعة شاورما ميكس فراخ ولحمة مع بطاطا بالبهارات وتومية وطحينة.', 'assets/arabi.webp', 'مميز'],
    ['ml-tawook', 3, 'بوكس الشيش طاووق', 290, 'أسياخ شيش طاووق مشوية مع رز أصفر، سلطة فتّوش، تومية ومشروب.', 'assets/tawook.jpg', ''],
    ['ml-combo', 3, 'كومبو برغر جمرة', 265, 'برغر جمرة دبل مع بطاطا مقرمشة ومشروب ليمون نعنع أو كركديه.', 'assets/smash.webp', 'جديد'],

    // 4: المقبلات (8)
    ['cheesefries', 4, 'بطاطا بالجبنة والهالبينو', 85, 'بطاطا مقلية مقرمشة غرقانة صوص شيدر دافي وشرائح هالبينو فريش.', 'assets/cheesefries.jpg', 'الأكثر مبيعًا'],
    ['fries', 4, 'بطاطا جمرة مقرمشة', 55, 'بطاطا ذهبية مقرمشة بملح البحر وخلطة بهارات جمرة الخاصة.', 'assets/fries.webp', ''],
    ['hummus', 4, 'حمّص بالطحينة والزيت', 70, 'حمّص ناعم كريمي بالطحينة وعصير الليمون ورشّة زيت زيتون بكر.', 'assets/hummus.webp', ''],
    ['ap-hum-meat', 4, 'حمّص باللحمة والصنوبر', 135, 'طبق حمّص دافي مغطى بلحمة مفرومة متبّلة ومكسرات محمّصة.', 'assets/hummus.webp', 'مميز'],
    ['ap-toum', 4, 'تومية شامية كريمية', 45, 'تومية جمرة المحضّرة طازة يوميًا بقوام ناعم ونكهة متوازنة.', 'assets/hummus.webp', ''],
    ['ap-fries-sp', 4, 'بطاطا ببهارات الكاجون', 65, 'بطاطا مقرمشة متبّلة بالبابريكا المدخّنة والكاجون الحار الخفيف.', 'assets/cheesefries.jpg', 'حار'],
    ['ap-tahini', 4, 'طحينة بالليمون والكمون', 45, 'سلطة طحينة بيتي ناعمة مع لمسة لمون وكمون وبقدونس طازة.', 'assets/hummus.webp', ''],
    ['ap-pickle', 4, 'طبق مخلّلات مشكّل', 40, 'لفت، خيار وفلفل مخلّل على الطريقة الشامية الأصيلة.', 'assets/fries.webp', ''],

    // 5: السلطات (8)
    ['fattoush', 5, 'فتّوش بدبس الرمّان', 85, 'خضرة الموسم الطازة مع دبس الرمّان، السمّاق وعيش محمّص مقرمش.', 'assets/fattoush.webp', 'الأكثر مبيعًا'],
    ['tabbouleh', 5, 'تبّولة شامية أصلية', 80, 'بقدونس مفروم ناعم مع برغل، طماطم، نعنع، زيت زيتون وعصير ليمون.', 'assets/tabbouleh.webp', ''],
    ['sl-coleslaw', 5, 'كول سلو كريمية', 55, 'كرنب أبيض وجزر مبشور بصوص كريمي متوازن يناسب البرغر والشاورما.', 'assets/fattoush.webp', ''],
    ['sl-grill', 5, 'سلطة خضار مشوية', 90, 'بصل، فلفل ألوان وطماطم مشوية عَ الفحم مع دبس الرمّان والكمون.', 'assets/tabbouleh.webp', 'جديد'],
    ['sl-green', 5, 'سلطة بلدي مصري', 55, 'طماطم، خيار، بقدونس، فلفل وبصل مع تتبيلة ليمون وشطة خفيفة.', 'assets/fattoush.webp', ''],
    ['sl-rocca', 5, 'جرجير بالسماق والرمّان', 75, 'أوراق جرجير فريش مع بصل أحمر، سمّاق وحبات رمّان.', 'assets/tabbouleh.webp', 'خفيف'],
    ['sl-yogurt', 5, 'سلطة زبادي بالخيار', 50, 'زبادي بلدي كريمي مع خيار مبشور، نعنع مجفف ولمسة توم خفيفة.', 'assets/fattoush.webp', ''],
    ['sl-chicken', 5, 'سلطة شاورما فراخ', 135, 'فتّوش غني بقطع شاورما فراخ مشوية عَ الفحم مع صوص تومية خفيف.', 'assets/tabbouleh.webp', 'وجبة'],

    // 6: المشروبات (8)
    ['karkadeh', 6, 'كركديه مثلّج أسواني', 50, 'كركديه طبيعي بارد ومنعش مع تلج وورق نعنع طازة.', 'assets/karkadeh.jpg', 'الأكثر مبيعًا'],
    ['mint', 6, 'ليمون ونعنع فريش', 55, 'عصير ليمون طبيعي مخفوق مع نعنع أخضر فريش وتلج مجروش.', 'assets/mint.webp', 'الأكثر مبيعًا'],
    ['red', 6, 'عصير رمّان طبيعي', 75, 'رمّان معصور على الطلب بدون إضافات، مع تلج وورق نعنع.', 'assets/red.webp', ''],
    ['dr-tamarind', 6, 'تمر هندي طبيعي', 55, 'مشروب التمر هندي الأصلي المحضّر يوميًا بارد ومثالي مع المشاوي.', 'assets/karkadeh.jpg', ''],
    ['dr-lemon-g', 6, 'ليمون بالنعنع والجنزبيل', 60, 'ميكس منعش بين الليمون، النعنع الأخضر ولمسة جنزبيل فريش.', 'assets/mint.webp', 'جديد'],
    ['dr-hibiscus', 6, 'موهيتو كركديه وفراولة', 70, 'كركديه بارد مع صودا، نعنع وشرائح ليمون بطعم عصري منعش.', 'assets/karkadeh.jpg', 'مميز'],
    ['dr-pome-m', 6, 'كوكتيل رمّان ونعنع', 80, 'مزيج عصير رمّان طبيعي مع ليمون ونعنع وتلج.', 'assets/red.webp', ''],
    ['dr-water', 6, 'مياه معدنية كبيرة', 20, 'زجاجة مياه معدنية باردة 1.5 لتر.', 'assets/mint.webp', ''],

    // 7: الحلويات (8)
    ['omali', 7, 'أم علي بالمكسرات', 105, 'طاجن أم علي سخن برقائق الجلاش والحليب والكريمة المحمّصة مع فستق ولوز وزبيب.', 'assets/omali.jpg', 'الأكثر مبيعًا'],
    ['knafeh', 7, 'كنافة خشنة بالجبنة', 110, 'قطعة كنافة سخنة بالجبنة السايحة والشربات ورشّة فستق حلبي.', 'assets/knafeh.webp', 'الأكثر مبيعًا'],
    ['baklava', 7, 'بقلاوة بالفستق الحلبي', 140, '4 قطع بقلاوة برقائق العجين الهشّ محشوة فستق حلبي وسمنة بلدي.', 'assets/baklava.webp', 'مميز'],
    ['ds-soft', 7, 'كنافة ناعمة بالقشطة', 120, 'كنافة ناعمة محشوة قشطة بلدي طازة مع شربات دافي وفستق.', 'assets/knafeh.webp', 'جديد'],
    ['ds-omali-n', 7, 'أم علي نوتيلا ومكسرات', 125, 'طاجن أم علي كريمي مع طبقة شوكولاتة بندق ومكسرات محمّصة.', 'assets/omali.jpg', 'خاص'],
    ['ds-bak-mix', 7, 'بوكس بقلاوة مشكّل', 260, '10 قطع بقلاوة بالفستق واللوز والجوز مثالي للجمعات والهدايا.', 'assets/baklava.webp', 'عائلي'],
    ['ds-kn-nut', 7, 'كنافة بالمكسرات والكريمة', 130, 'كنافة محمّصة ذهبية محشوة قشطة ومكسرات مشكلة.', 'assets/knafeh.webp', ''],
    ['ds-omali-c', 7, 'أم علي قشطة عسل', 115, 'طاجن أم علي باللبن الطبيعي مع قشطة بلدي ورشّة عسل نحل.', 'assets/omali.jpg', '']
  ];

  const products = rawProducts.map(([id, catIdx, name, price, desc, image, badge, featured]) => ({
    id,
    catIdx,
    cat: categories[catIdx][0],
    name,
    price,
    desc,
    image,
    badge: badge || '',
    featured: Boolean(featured)
  }));

  const byId = new Map(products.map(p => [p.id, p]));
  const item = id => byId.get(id);

  // Sizes & optional add-ons per category type
  const sizesByType = {
    savory: [
      { id: 'reg', label: 'وسط', extra: 0 },
      { id: 'lg', label: 'كبير', extra: 35 },
      { id: 'xl', label: 'إكسترا عائلي', extra: 75 }
    ],
    drink: [
      { id: 'reg', label: 'وسط 400مل', extra: 0 },
      { id: 'lg', label: 'كبير 700مل', extra: 20 },
      { id: 'xl', label: 'إزازة 1.5ل', extra: 55 }
    ],
    sweet: [
      { id: 'reg', label: 'فردي', extra: 0 },
      { id: 'lg', label: 'دبل', extra: 45 },
      { id: 'xl', label: 'عائلي', extra: 110 }
    ]
  };
  const addonsByType = {
    savory: [
      { id: 'toum', label: 'تومية إضافية', price: 20 },
      { id: 'cheddar', label: 'جبنة شيدر سايحة', price: 25 },
      { id: 'fries', label: 'بطاطا جانبية', price: 40 },
      { id: 'saj', label: 'عيش صاج محمّص', price: 15 }
    ],
    drink: [
      { id: 'mint', label: 'نعنع إضافي', price: 10 },
      { id: 'ice', label: 'ثلج زيادة', price: 0 }
    ],
    sweet: [
      { id: 'cream', label: 'قشطة بلدي', price: 20 },
      { id: 'pist', label: 'فستق حلبي زيادة', price: 30 },
      { id: 'icecream', label: 'بولة آيس كريم', price: 25 }
    ]
  };
  const productType = p => (p.catIdx === 6 ? 'drink' : p.catIdx === 7 ? 'sweet' : 'savory');

  // Egyptian branches
  const branches = ['المعادي', 'مصر الجديدة', 'الشيخ زايد', 'التجمع الخامس'];
  const streets = [
    'شارع 9، بجوار محطة المعادي',
    'ميدان الكوربة، شارع بغداد',
    'أركان بلازا، المحور المركزي',
    'الداون تاون، التسعين الجنوبي'
  ];
  let currentBranch = branches[0];
  const popup = $('#popup');
  let noticeTimer;

  function toast(text) {
    const el = $('#notice');
    el.textContent = text;
    el.classList.add('visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => el.classList.remove('visible'), 2500);
  }

  function setBranch(name) {
    currentBranch = branches.includes(name) ? name : branches[0];
    $('#branchOptions').innerHTML = branches.map((branch, i) =>
      `<button aria-pressed="${branch === currentBranch}" data-branch="${i}">${icon('pin')}<span>${branch}
        <small>${streets[i]} · يوميًا من ١٢ ظهرًا إلى ٢ صباحًا</small></span>${icon('check')}</button>`
    ).join('');
  }
  setBranch(currentBranch);

  // Scroll-Driven Hero Slideshow
  const heroSlides = [
    ['saj', 'شاورما', 'عَ الفحم'],
    ['smash', 'برغر', 'جمرة'],
    ['mix', 'مشاوي', 'عَ الجمر'],
    ['familybox', 'بوكس', 'العيلة']
  ];
  let slide = 0;
  let heroRaf = 0;

  function setSlideUI(index, animate = true) {
    const next = (index + heroSlides.length) % heroSlides.length;
    if (next === slide && animate) return;
    slide = next;
    const [id, title, tagline] = heroSlides[slide];
    const product = item(id);
    $$('.slide').forEach((image, i) => {
      image.classList.toggle('active', i === slide);
      image.setAttribute('aria-hidden', i !== slide);
    });
    $$('[data-slide]').forEach((dot, i) => dot.setAttribute('aria-pressed', slide === i));
    $('#heroKicker').textContent = `${arabicDigits(String(slide + 1).padStart(2, '0'))} / ${arabicDigits(String(heroSlides.length).padStart(2, '0'))} · ${product.cat}`;
    $('#first').textContent = title;
    $('#second').textContent = tagline;
    $('#summary').textContent = product.desc;
    $('#heroPrice').textContent = Math.round(product.price);
    $('#heroOrder').dataset.product = id;
    $('#scrollHint').classList.toggle('faded', slide > 0);
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('#heroText').animate(
        [{ opacity: 0.2, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
    }
  }

  function scrollToSlide(targetIdx) {
    const idx = (targetIdx + heroSlides.length) % heroSlides.length;
    const track = $('.hero-track');
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 10) {
      setSlideUI(idx, true);
      return;
    }
    const targetY = track.offsetTop + (idx / Math.max(1, heroSlides.length - 1)) * scrollable * 0.92;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    setSlideUI(idx, true);
  }

  function syncHeroScroll() {
    const track = $('.hero-track');
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
    $('#heroProgress').style.transform = `scaleX(${Math.max(0.08, raw)})`;
    const activeIdx = Math.min(heroSlides.length - 1, Math.floor(raw * heroSlides.length));
    if (activeIdx !== slide && rect.bottom > 80) {
      setSlideUI(activeIdx, true);
    }
    if (raw > 0.08) $('#scrollHint').classList.add('faded');
    else $('#scrollHint').classList.remove('faded');
  }

  let touch;
  $('.hero').addEventListener('touchstart', e => { touch = e.touches[0]; }, { passive: true });
  $('.hero').addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) scrollToSlide(slide + Math.sign(dx));
    touch = null;
  }, { passive: true });

  // Favorites (localStorage)
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem('jamra.saved.v2') || '[]')); } catch {}
  function syncLikes() {
    $$('.saved').forEach(btn => btn.classList.toggle('has-saved', saved.size > 0));
    $$('[data-like]').forEach(btn => {
      const id = btn.dataset.like;
      if (!item(id)) return;
      btn.setAttribute('aria-pressed', saved.has(id));
      btn.setAttribute('aria-label', (saved.has(id) ? 'إزالة من المفضلة، ' : 'حفظ في المفضلة، ') + item(id).name);
    });
  }
  function like(id) {
    if (!item(id)) return;
    if (saved.has(id)) {
      saved.delete(id);
      toast('تمت الإزالة من المفضلة');
    } else {
      saved.add(id);
      toast('تم الحفظ في المفضلة');
    }
    try { localStorage.setItem('jamra.saved.v2', JSON.stringify([...saved])); } catch {}
    syncLikes();
  }

  // Category Rail with product counts
  const rail = $('#categories');
  const categoryCounts = categories.map((_, i) => products.filter(p => p.catIdx === i).length);
  rail.innerHTML = [
    `<button class="category" data-category="all" aria-pressed="true">
      <span class="cat-img-wrap"><img src="assets/familybox.jpg" alt="" width="108" height="108"></span>
      <span>الكل</span>
      <small>${products.length} منتج</small>
    </button>`,
    ...categories.map(([label, img], i) => `
      <button class="category" data-category="${i}" aria-pressed="false">
        <span class="cat-img-wrap"><img src="${img}" alt="" width="108" height="108" loading="lazy"></span>
        <span>${label}</span>
        <small>${categoryCounts[i]} أصناف</small>
      </button>`)
  ].join('');

  function updateSteps() {
    const max = rail.scrollWidth - rail.clientWidth;
    $('[data-step="-1"]').disabled = Math.abs(rail.scrollLeft) < 2;
    $('[data-step="1"]').disabled = Math.abs(rail.scrollLeft) >= max - 2;
  }
  rail.addEventListener('scroll', updateSteps, { passive: true });
  new ResizeObserver(updateSteps).observe(rail);

  // Store Filtering, Sorting & Pagination State
  const state = {
    category: 'all',
    search: '',
    sort: 'featured',
    price: 'all',
    limit: 16
  };

  function getFilteredProducts() {
    const q = normalize(state.search);
    let list = products.filter(p => {
      if (state.category !== 'all' && p.catIdx !== state.category) return false;
      if (state.price === 'under100' && p.price >= 100) return false;
      if (state.price === '100to250' && (p.price < 100 || p.price > 250)) return false;
      if (state.price === 'over250' && p.price <= 250) return false;
      if (q && !normalize(`${p.name} ${p.cat} ${p.desc} ${p.badge}`).includes(q)) return false;
      return true;
    });
    if (state.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (state.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (state.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || (a.badge ? -1 : 1));
    return list;
  }

  function renderProducts() {
    const allFiltered = getFilteredProducts();
    const showing = state.category === 'all' && !state.search && state.price === 'all'
      ? allFiltered.slice(0, state.limit)
      : allFiltered;

    const heading = state.category === 'all' ? 'منتجات جمرة' : categories[state.category][0];
    $('#dishesTitle').textContent = heading;
    $('#menuMeta').textContent = `عرض ${showing.length} من أصل ${allFiltered.length} منتج · الأسعار بالجنيه المصري`;

    const expandBtn = $('#expand');
    if (showing.length < allFiltered.length) {
      expandBtn.dataset.do = 'showall';
      expandBtn.innerHTML = `عرض الكل (${allFiltered.length}) ${icon('arrow')}`;
    } else {
      expandBtn.dataset.do = 'reset';
      expandBtn.innerHTML = `عرض المختارات ${icon('arrow')}`;
    }

    $$('.category').forEach(btn => {
      const catVal = btn.dataset.category;
      const isActive = catVal === 'all' ? state.category === 'all' : Number(catVal) === state.category;
      btn.setAttribute('aria-pressed', isActive);
    });

    if (!showing.length) {
      $('#products').innerHTML = `
        <div class="empty-grid">
          <h3>مفيش منتجات مطابقة للبحث</h3>
          <p>جرّب كلمة تانية أو امسح الفلاتر عشان تشوف كل أصناف جمرة.</p>
          <button class="btn hot" data-do="reset">عرض كل المنتجات</button>
        </div>`;
      $('#loadMoreWrap').innerHTML = '';
      return;
    }

    $('#products').innerHTML = showing.map(p => {
      const kicker = p.badge ? `${p.cat} · ${p.badge}` : p.cat;
      return `
        <article class="dish">
          <button class="like circle" data-like="${p.id}">${icon('heart')}</button>
          <button class="open-item" data-product="${p.id}">
            <div class="dish-media ${isBlend(p.image) ? 'blend' : ''}">
              <img src="${p.image}" width="270" height="270" alt="${p.name}" loading="lazy" onerror="this.remove();this.parentElement.classList.add('img-fallback');">
            </div>
            <span class="dish-kicker">${kicker}</span>
            <strong>${p.name}</strong>
            <p class="dish-desc">${p.desc}</p>
          </button>
          <div class="dish-foot">
            <div class="dish-price-group">
              <bdi>${money(p.price)}</bdi>
              <small>وسط</small>
            </div>
            <button class="add circle" data-add="${p.id}" aria-label="أضف ${p.name} للسلّة">${icon('plus')}</button>
          </div>
        </article>`;
    }).join('');

    const remaining = allFiltered.length - showing.length;
    $('#loadMoreWrap').innerHTML = remaining > 0
      ? `<button class="btn hot" data-do="more">عرض المزيد (${Math.min(16, remaining)} منتج) ${icon('down')}</button>
         <button class="btn outline" style="color:var(--ink);border-color:var(--line)" data-do="showall">عرض كل الـ ${allFiltered.length} منتج</button>`
      : '';

    syncLikes();
  }

  function showMenu(filter) {
    if (popup.open) popup.close();
    if (filter === 'all') {
      state.category = 'all';
      state.limit = products.length;
    } else if (filter === 'popular' || filter === 'reset') {
      state.category = 'all';
      state.search = '';
      state.price = 'all';
      state.sort = 'featured';
      state.limit = 16;
      $('#inlineSearch').value = '';
      $('#priceSelect').value = 'all';
      $('#sortSelect').value = 'featured';
    } else {
      state.category = Number(filter);
    }
    renderProducts();
    $('#menu').scrollIntoView({ behavior: 'smooth' });
  }

  $('#inlineSearch').addEventListener('input', e => {
    state.search = e.target.value;
    renderProducts();
  });
  $('#sortSelect').addEventListener('change', e => {
    state.sort = e.target.value;
    renderProducts();
  });
  $('#priceSelect').addEventListener('change', e => {
    state.price = e.target.value;
    renderProducts();
  });

  renderProducts();

  // Popup helper
  function showPopup(title, content, type) {
    popup.className = type;
    popup.innerHTML = `<div class="popup-head"><h2 id="popupTitle">${title}</h2><button class="circle" data-do="close" aria-label="إغلاق">${icon('close')}</button></div>` + content;
    if (!popup.open) popup.showModal();
    popup.scrollTop = 0;
    syncLikes();
  }
  popup.addEventListener('click', e => {
    if (e.target !== popup) return;
    const rect = popup.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) popup.close();
  });

  // Rich Product Detail Modal with gallery thumbs, size variants, add-ons & quantity
  function showProduct(id) {
    const p = item(id);
    if (!p) return;
    const type = productType(p);
    const sizes = sizesByType[type];
    const addons = addonsByType[type];

    // Gallery thumbnails (main photo + related category photos)
    const relatedImgs = Array.from(new Set([
      p.image,
      ...products.filter(x => x.catIdx === p.catIdx && x.image !== p.image).map(x => x.image)
    ])).slice(0, 4);

    let qty = 1;
    let selectedSize = sizes[0];
    const selectedAddons = new Set();

    const calcUnit = () => p.price + selectedSize.extra + [...selectedAddons].reduce((s, a) => s + a.price, 0);

    showPopup(p.name, `
      <div class="detail-photo ${isBlend(p.image) ? 'blend' : ''}" id="detailStage">
        <img id="detailMainImg" src="${p.image}" alt="${p.name}">
        <button class="like circle" data-like="${p.id}">${icon('heart')}</button>
      </div>
      ${relatedImgs.length > 1 ? `
        <div class="detail-thumbs" aria-label="صور إضافية للصنف">
          ${relatedImgs.map((src, i) => `
            <button type="button" data-thumb="${src}" aria-pressed="${i === 0}" aria-label="عرض صورة ${i + 1}">
              <img src="${src}" alt="">
            </button>`).join('')}
        </div>` : ''}
      <p class="detail-kicker">${p.cat}${p.badge ? ` · ${p.badge}` : ''} · <bdi>${money(p.price)}</bdi></p>
      <p class="detail-desc">${p.desc}</p>

      <fieldset class="variant-group">
        <legend>اختر الحجم</legend>
        <div class="variant-options">
          ${sizes.map((s, i) => `
            <label class="variant-chip">
              <input type="radio" name="p-size" value="${s.id}" ${i === 0 ? 'checked' : ''}>
              <span>${s.label}<small>${s.extra ? `+${s.extra} ج.م` : 'السعر الأساسي'}</small></span>
            </label>`).join('')}
        </div>
      </fieldset>

      <fieldset class="variant-group">
        <legend>إضافات اختيارية</legend>
        <div class="variant-options addons">
          ${addons.map(a => `
            <label class="variant-chip">
              <input type="checkbox" name="p-addon" value="${a.id}">
              <span>${a.label}<small>${a.price ? `+${a.price} ج.م` : 'مجانًا'}</small></span>
            </label>`).join('')}
        </div>
      </fieldset>

      <label class="note-label" for="note">ملاحظات على التحضير <small>(اختياري)</small></label>
      <input type="text" id="note" maxlength="120" placeholder="مثلاً: بدون توم، صوص على الجنب، عيش محمّص...">
      <div class="detail-actions">
        <div class="quantity">
          <button type="button" aria-label="تقليل الكمية" id="decrease" disabled>${icon('minus')}</button>
          <output>1</output>
          <button type="button" aria-label="زيادة الكمية" id="increase">${icon('plus')}</button>
        </div>
        <button type="button" class="btn hot" id="buy">أضف للسلّة <bdi>${money(p.price)}</bdi></button>
      </div>`, 'detail');

    const updatePrice = () => {
      $('.quantity output').textContent = qty;
      $('#decrease').disabled = qty <= 1;
      $('#increase').disabled = qty >= 99;
      $('#buy bdi').textContent = money(calcUnit() * qty);
    };

    popup.querySelectorAll('[data-thumb]').forEach(btn => {
      btn.onclick = () => {
        const src = btn.dataset.thumb;
        $('#detailMainImg').src = src;
        $('#detailStage').classList.toggle('blend', isBlend(src));
        popup.querySelectorAll('[data-thumb]').forEach(b => b.setAttribute('aria-pressed', b === btn));
      };
    });

    popup.querySelectorAll('input[name="p-size"]').forEach(radio => {
      radio.onchange = () => {
        selectedSize = sizes.find(s => s.id === radio.value) || sizes[0];
        updatePrice();
      };
    });
    popup.querySelectorAll('input[name="p-addon"]').forEach(cb => {
      cb.onchange = () => {
        const addon = addons.find(a => a.id === cb.value);
        if (!addon) return;
        if (cb.checked) selectedAddons.add(addon);
        else selectedAddons.delete(addon);
        updatePrice();
      };
    });
    $('#increase').onclick = () => { qty = Math.min(99, qty + 1); updatePrice(); };
    $('#decrease').onclick = () => { qty = Math.max(1, qty - 1); updatePrice(); };
    $('#buy').onclick = () => {
      const userNote = $('#note').value.trim();
      const parts = [selectedSize.label];
      if (selectedAddons.size) parts.push([...selectedAddons].map(a => a.label).join('، '));
      if (userNote) parts.push(userNote);
      const customNote = parts.join(' · ');
      const unitPrice = calcUnit();
      window.order.addCustom(id, qty, customNote, unitPrice);
      popup.close();
    };
  }

  function showList(onlySaved) {
    const list = products.filter(p => !onlySaved || saved.has(p.id));
    showPopup(onlySaved ? 'المفضلة' : 'ابحث في المتجر',
      (onlySaved ? '' : `<input type="search" id="query" aria-label="البحث" placeholder="ابحث عن شاورما، برغر، كفتة، حلويات..." autofocus>`) +
      '<div id="results"></div>', 'lookup');
    function results(query) {
      const nq = normalize(query);
      const matches = list.filter(p => !nq || normalize(`${p.name} ${p.cat} ${p.desc} ${p.badge}`).includes(nq));
      $('#results').innerHTML = matches.map(p => `
        <button data-product="${p.id}">
          <img src="${p.image}" alt="" loading="lazy">
          <span class="res-text"><strong>${p.name}</strong><small>${p.cat}${p.badge ? ` · ${p.badge}` : ''}</small></span>
          <bdi>${money(p.price)}</bdi>
          ${icon('arrow')}
        </button>`).join('') ||
        `<div class="empty"><p>${onlySaved ? 'اضغط على القلب جنب أي منتج لتحفظه هنا.' : 'مفيش صنف بالاسم ده. جرّب كلمة تانية.'}</p><button class="btn hot" data-do="all">تصفّح المتجر</button></div>`;
    }
    results('');
    if (!onlySaved) {
      $('#query').focus();
      $('#query').oninput = e => results(e.target.value);
    }
  }

  // Meal Builder
  const choices = [
    ['الساندويش الرئيسي', ['saj', 'smash', 'crunch', 'arayes']],
    ['الجانبي', ['cheesefries', 'fries', 'hummus', 'fattoush', '']],
    ['المشروب', ['karkadeh', 'mint', 'red', '']]
  ];
  const combo = choices.map(([, options]) => options[0]);
  $('#choices').innerHTML = choices.map(([title, options], i) =>
    `<fieldset><legend>${title}</legend>${options.map((id, j) => `
      <label><input type="radio" name="option${i}" value="${id}" ${j === 0 ? 'checked' : ''}>
        <span>${id ? item(id).name : 'بدون'}</span></label>`).join('')}</fieldset>`).join('');

  function refreshCombo() {
    let total = 0;
    $('#tray').innerHTML = combo.map((id, i) => {
      if (!id) return '';
      total += item(id).price;
      return `<img class="part${i}" src="${item(id).image}" alt="" loading="lazy">`;
    }).join('');
    $('#comboPrice').textContent = money(total);
  }
  refreshCombo();
  $('#builder').onchange = e => {
    combo[Number(e.target.name.slice(-1))] = e.target.value;
    refreshCombo();
  };
  $('#builder').onsubmit = e => {
    e.preventDefault();
    const entries = combo.filter(Boolean);
    if (window.order.addMany(entries)) toast('أضفنا وجبتك المخصّصة للسلّة');
  };

  window.Jamra = {
    products,
    money,
    icon,
    branches,
    getBranch: () => currentBranch,
    setBranch,
    openMenu: () => showMenu('all'),
    toast
  };

  // Delegated click handler
  document.addEventListener('click', e => {
    const button = e.target.closest('a,button');
    if (!button) return;
    const d = button.dataset;
    if (button.matches('#popup a')) popup.close();
    if (d.product) showProduct(d.product);
    if (d.add) window.order.add(d.add);
    if (d.like) like(d.like);
    if (d.shift) scrollToSlide(slide + Number(d.shift));
    if (d.slide) scrollToSlide(Number(d.slide));
    if (d.category !== undefined) {
      if (d.category === 'all') {
        state.category = 'all';
        renderProducts();
      } else {
        state.category = Number(d.category);
        renderProducts();
      }
      $('#dishes').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (d.step) rail.scrollBy({ left: -Number(d.step) * 220, behavior: 'smooth' });
    if (d.branch !== undefined) {
      setBranch(branches[Number(d.branch)]);
      toast('فرع الاستلام: ' + currentBranch);
    }
    switch (d.do) {
      case 'all': e.preventDefault(); showMenu('all'); break;
      case 'popular':
      case 'reset': e.preventDefault(); state.category = 'all'; state.search = ''; state.price = 'all'; state.sort = 'featured'; state.limit = 16; $('#inlineSearch').value = ''; $('#priceSelect').value = 'all'; $('#sortSelect').value = 'featured'; renderProducts(); break;
      case 'more': state.limit += 16; renderProducts(); break;
      case 'showall': state.limit = products.length; renderProducts(); break;
      case 'bag': window.order.open(); break;
      case 'orders': window.order.openHistory(); break;
      case 'saved': if (popup.open) popup.close(); showList(true); break;
      case 'search': showList(false); break;
      case 'close': popup.close(); break;
      case 'navigation':
        showPopup('جمرة', '<nav>' + $('#links').innerHTML + '<a href="#build">جهّز وجبتك</a><button data-do="saved">المفضلة ' + icon('heart') + '</button><button data-do="orders">طلباتي السابقة ' + icon('receipt') + '</button></nav>', 'mobile-nav');
        break;
    }
  });

  // Synchronized scroll handler for sticky header + active nav + scroll-driven hero
  const syncScroll = () => {
    $('#header').classList.toggle('solid', window.scrollY > 36);
    syncHeroScroll();
    let id = 'home';
    for (const section of ['menu', 'offer', 'build', 'about', 'branches']) {
      const el = $('#' + section);
      if (el && el.getBoundingClientRect().top < innerHeight * 0.38) id = section;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = 'branches';
    $$('#links a').forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  syncScroll();
  window.addEventListener('scroll', () => {
    if (heroRaf) return;
    heroRaf = requestAnimationFrame(() => {
      syncScroll();
      heroRaf = 0;
    });
  }, { passive: true });
})();
