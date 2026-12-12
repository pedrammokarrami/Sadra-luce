export interface VillaMediaAsset {
  id: string;
  src: string;
  isConcept: boolean;
  category: 'architecture' | 'pool-sauna' | 'nature' | 'wellness';
  aspect: '16/9' | '4/3' | '3/4';
  titleEn: string;
  titleFa: string;
  captionEn: string;
  captionFa: string;
}

export interface ExperienceItem {
  id: string;
  slug: string;
  image: string;
  isConceptImage: boolean;
  titleEn: string;
  titleFa: string;
  shortEn: string;
  shortFa: string;
  descriptionEn: string;
  descriptionFa: string;
  highlightsEn: string[];
  highlightsFa: string[];
  durationNoteEn: string;
  durationNoteFa: string;
}

export interface IslandPlace {
  id: string;
  category: 'nature' | 'culture' | 'coast';
  nameEn: string;
  nameFa: string;
  summaryEn: string;
  summaryFa: string;
  factEn: string;
  factFa: string;
  /** Normalized SVG map coordinates (0-1000 x 0-480) on Qeshm island silhouette */
  mapX: number;
  mapY: number;
  image: string;
}

const ASSET_BASE =
  typeof import.meta !== 'undefined' &&
  typeof import.meta.env !== 'undefined' &&
  import.meta.env.BASE_URL
    ? import.meta.env.BASE_URL
    : '/';

const withBase = (relPath: string) => `${ASSET_BASE}${relPath.replace(/^\//, '')}`;

export const SITE_IMAGES = {
  heroVilla: withBase('src/assets/images/hero_qeshm_villa_1797086943924.jpg'),
  interiorLiving: withBase('src/assets/images/villa_interior_living_1797086944215.jpg'),
  poolSauna: withBase('src/assets/images/villa_pool_sauna_1797086944502.jpg'),
  mangroveLenj: withBase('src/assets/images/exp_qeshm_mangrove_1797086945188.jpg'),
  desertCanyon: withBase('src/assets/images/exp_desert_canyon_1797086944860.jpg'),
  sunriseYoga: withBase('src/assets/images/wellness_sunrise_yoga_1797086945946.jpg'),
} as const;

export const SITE_CONFIG = {
  brandName: 'LUC',
  persianBrandName: 'لوک',
  location: {
    en: 'Qeshm Island, Persian Gulf, Iran',
    fa: 'جزیره قشم، خلیج فارس، ایران',
    /**
     * Exact LUC Villa coordinates resolved from owner's Google Maps location link:
     * https://maps.app.goo.gl/2DwJD8fuTcESkRtt7?g_st=ic
     */
    coordinatesConfirmed: true,
    exactCoordinates: {
      lat: 26.7352235,
      lng: 55.8398091,
      sourceUrl: 'https://maps.app.goo.gl/2DwJD8fuTcESkRtt7?g_st=ic',
      labelEn: 'LUC Villa · 26.7352° N, 55.8398° E · Qeshm Island',
      labelFa: 'ویلای لوک · ۲۶.۷۳۵۲° شمالی، ۵۵.۸۳۹۸° شرقی · جزیره قشم',
    },
    generalQeshmRegion: {
      lat: 26.85,
      lng: 55.9,
      labelEn: 'Qeshm Island · Persian Gulf Coast',
      labelFa: 'جزیره قشم · کرانه خلیج فارس',
    },
  },
  concierge: {
    /**
     * Set real WhatsApp number in international format without '+' when provided by owner (e.g., '989120000000').
     * Kept empty until owner provides the real number.
     */
    whatsappNumber: '',
    whatsappConfigured: false,
    instagramUrl: '',
    instagramHandle: 'NEEDS OWNER INPUT',
    email: '',
    emailStatus: 'NEEDS OWNER INPUT',
    ownerInputNoteEn: 'Direct WhatsApp number, official Instagram handle, and email address are marked as pending owner confirmation.',
    ownerInputNoteFa: 'شماره واتساپ رسمی، صفحه اینستاگرام و ایمیل اختصاصی در انتظار دریافت اطلاعات نهایی از مالک ویلا است.',
  },
  villaSpecs: [
    { id: 'bedrooms', labelEn: '2 Bedrooms', labelFa: '۲ اتاق خواب' },
    { id: 'guests', labelEn: 'Up to 6 Guests', labelFa: 'ظرفیت تا ۶ مهمان' },
    { id: 'pool', labelEn: 'Outdoor Swimming Pool', labelFa: 'استخر روباز' },
    { id: 'sauna', labelEn: 'Steam Sauna', labelFa: 'سونا بخار' },
    { id: 'terrace', labelEn: 'Terrace with Sea & Desert Views', labelFa: 'تراس با چشم‌انداز دریا و کویر' },
  ],
} as const;

export const EXPERIENCES_DATA: ExperienceItem[] = [
  {
    id: 'lenj-boat-tour',
    slug: 'lenj-boat-tour',
    image: SITE_IMAGES.mangroveLenj,
    isConceptImage: true,
    titleEn: 'Lenj Boat Tour',
    titleFa: 'گشت با لنج سنتی',
    shortEn: 'Wooden vessel journeys along Qeshm’s quiet shoreline at golden hour.',
    shortFa: 'سفر دریایی آرام با لنج‌های چوبی اصیل در کرانه‌های خلیج فارس.',
    descriptionEn:
      'Step aboard a handcrafted wooden Lenj vessel built in the maritime tradition of the Persian Gulf. Cruise past calm coastal coves and witness Qeshm’s living seafaring heritage as light softens across the strait.',
    descriptionFa:
      'سوار بر لنج چوبی دست‌ساز، میراث زنده دریانوردی خلیج فارس را تجربه کنید. در آرامش آب‌های نیلگون قشم و هم‌زمان با طلایی‌شدن افق، کرانه‌های بکر جزیره را از زاویه‌ای اصیل تماشا کنید.',
    highlightsEn: [
      'Traditional wooden Lenj craftsmanship native to the Persian Gulf',
      'Unhurried coastal route tailored to tidal and weather conditions',
      'Sunrise or late-afternoon departure options via Concierge',
    ],
    highlightsFa: [
      'آشنایی با هنر اصیل لنج‌سازی سنتی در سواحل خلیج فارس',
      'مسیر ساحلی آرام و هماهنگ با شرایط جزر و مد و آب‌وهوا',
      'امکان هماهنگی گشت در طلوع یا غروب آفتاب از طریق کانسیرج',
    ],
    durationNoteEn: 'Duration confirmed by Concierge upon seasonal schedule (NEEDS OWNER INPUT)',
    durationNoteFa: 'مدت‌زمان دقیق بر اساس فصل و هماهنگی با میزبان اعلام می‌شود',
  },
  {
    id: 'mangrove-safari',
    slug: 'mangrove-safari',
    image: SITE_IMAGES.mangroveLenj,
    isConceptImage: true,
    titleEn: 'Mangrove Safari',
    titleFa: 'سافاری جنگل‌های حرا',
    shortEn: 'Quiet tidal passages through Qeshm’s protected Hara sea-forest.',
    shortFa: 'عبور آرام از میان گذرگاه‌های جزرومدی جنگل دریایی حرا.',
    descriptionEn:
      'Explore the Hara Protected Area on Qeshm’s northern coast, where Avicennia marina trees rise directly from brackish tidal channels and shelter migratory coastal birds.',
    descriptionFa:
      'جنگل‌های حرا در کرانه شمالی قشم، اکوسیستمی کم‌نظیر است که درختان شورپسند آن با جزر و مد آب زنده می‌مانند و پناهگاه پرندگان مهاجر در فصول معتدل هستند.',
    highlightsEn: [
      'Guided passage through natural tidal waterways of the Hara Reserve',
      'Observation of coastal birdlife and living intertidal roots',
      'Scheduled around high-tide windows for serene navigation',
    ],
    highlightsFa: [
      'پیمایش آرام آبراه‌های طبیعی در منطقه حفاظت‌شده حرا',
      'تماشای پرندگان ساحلی و ریشه‌های تنفسی درختان دریایی',
      'زمان‌بندی دقیق بر اساس ساعات مد آب',
    ],
    durationNoteEn: 'Tide-dependent schedule confirmed via Concierge (NEEDS OWNER INPUT)',
    durationNoteFa: 'زمان‌بندی وابسته به ساعت مد آب و تأیید کانسیرج',
  },
  {
    id: 'water-sports',
    slug: 'water-sports',
    image: SITE_IMAGES.heroVilla,
    isConceptImage: true,
    titleEn: 'Water Sports',
    titleFa: 'ورزش‌های آبی',
    shortEn: 'Calm-water coastal sessions tailored to Persian Gulf conditions.',
    shortFa: 'تفریحات آبی منتخب متناسب با آرامش و شرایط آب‌های خلیج فارس.',
    descriptionEn:
      'From morning paddle sessions over clear coastal shallows to curated marine outings, LUC Concierge arranges equipment and local guidance based on daily sea conditions.',
    descriptionFa:
      'از پدل‌برد صبحگاهی بر روی آب‌های شفاف ساحلی تا برنامه‌های منتخب دریایی؛ کانسیرج لوک تجهیزات و هماهنگی محلی را متناسب با وضعیت روز دریا فراهم می‌کند.',
    highlightsEn: [
      'Curated morning coastal water sessions during calm sea windows',
      'Local marine coordination and safety briefing before departure',
      'Seamless return to LUC’s outdoor pool and warm cedar steam sauna',
    ],
    highlightsFa: [
      'برنامه‌های صبحگاهی در آرام‌ترین ساعات دریا',
      'هماهنگی کامل با راهنمایان محلی و رعایت اصول ایمنی',
      'بازگشت مستقیم به استخر روباز و سونا بخار ویلای لوک',
    ],
    durationNoteEn: 'Session timing arranged via Concierge (NEEDS OWNER INPUT)',
    durationNoteFa: 'مدت و زمان برنامه از طریق کانسیرج هماهنگ می‌شود',
  },
  {
    id: 'water-skiing',
    slug: 'water-skiing',
    image: SITE_IMAGES.poolSauna,
    isConceptImage: true,
    titleEn: 'Water Skiing',
    titleFa: 'اسکی روی آب',
    shortEn: 'Private open-water ski runs across smooth Gulf horizons.',
    shortFa: 'تجربه اسکی روی آب در پهنه صاف و گرم خلیج فارس.',
    descriptionEn:
      'When the Gulf lies glass-flat at first light, experience private water-skiing runs guided by experienced local marine skippers.',
    descriptionFa:
      'در ساعات آغازین روز که سطح خلیج فارس آرام و آینه‌گون است، اسکی روی آب را با همراهی ناخدایان باسابقه جزیره تجربه کنید.',
    highlightsEn: [
      'Early-morning smooth-water departures arranged on request',
      'Private boat charter and seasoned local crew',
      'Suitable for both confident riders and first-time guided runs',
    ],
    highlightsFa: [
      'اجرا در ساعات آرام صبح با هماهنگی قبلی',
      'قایق اختصاصی و تیم مجرب بومی',
      'مناسب برای علاقه‌مندان حرفه‌ای و تجربه نخست همراه با راهنما',
    ],
    durationNoteEn: 'Private charter duration confirmed via Concierge (NEEDS OWNER INPUT)',
    durationNoteFa: 'مدت اجاره و هماهنگی از طریق کانسیرج اعلام می‌شود',
  },
  {
    id: 'yoga-sessions',
    slug: 'yoga-sessions',
    image: SITE_IMAGES.sunriseYoga,
    isConceptImage: true,
    titleEn: 'Yoga Sessions',
    titleFa: 'جلسات یوگا',
    shortEn: 'Sunrise breathwork and movement on the sea-facing stone terrace.',
    shortFa: 'تمرینات تنفس و یوگا در طلوع آفتاب بر فراز تراس رو به دریا.',
    descriptionEn:
      'Reconnect with stillness on LUC’s private terrace as first light rises over the Persian Gulf. Private or small-group sessions can be requested in advance through the Concierge.',
    descriptionFa:
      'با طلوع نخستین پرتوهای خورشید بر خلیج فارس، بر تراس سنگی لوک به آرامش و تعادل بازگردید. جلسات خصوصی یا جمعی با هماهنگی قبلی برگزار می‌شوند.',
    highlightsEn: [
      'Private terrace setting overlooking sea and desert horizon',
      'Sunrise breathwork, restorative flow, or evening grounding',
      'Followed by herbal infusions and steam sauna recovery',
    ],
    highlightsFa: [
      'فضای خصوصی تراس با دید هم‌زمان به دریا و کویر',
      'تمرکز بر تنفس آگاهانه، تعادل و رهایی تنش',
      'همراهی با دمنوش‌های آرام‌بخش و بازیابی در سونا بخار',
    ],
    durationNoteEn: 'Instructor availability confirmed upon request (NEEDS OWNER INPUT)',
    durationNoteFa: 'زمان‌بندی و حضور مربی با هماهنگی قبلی تأیید می‌شود',
  },
  {
    id: 'desert-escape',
    slug: 'desert-escape',
    image: SITE_IMAGES.desertCanyon,
    isConceptImage: true,
    titleEn: 'Desert Escape',
    titleFa: 'سفر به کویر و ژئوپارک',
    shortEn: 'Private golden-hour journeys into Qeshm’s sculpted sandstone canyons.',
    shortFa: 'گشت اختصاصی غروب در دره‌ها و سازندهای صخره‌ای شگفت‌انگیز قشم.',
    descriptionEn:
      'Venture into Qeshm UNESCO Global Geopark’s wind-carved canyons and coastal mesas, where millennia of salt, stone, and sea breeze have shaped an otherworldly silence.',
    descriptionFa:
      'وارد ژئوپارک جهانی قشم شوید؛ جایی که باد، نمک و فرسایش طی هزاره‌ها دره‌ها و تندیس‌های صخره‌ای خاموش و بی‌نظیری را در قلب جزیره پدید آورده‌اند.',
    highlightsEn: [
      'Golden-hour and stargazing routes through Qeshm Geopark valleys',
      'Private vehicle and knowledgeable local island guide',
      'Curated quiet stops away from crowded tour buses',
    ],
    highlightsFa: [
      'مسیرهای اختصاصی دره ستارگان و تنگه‌های ژئوپارک در زمان طلایی غروب',
      'خودرو و راهنمای محلی آشنا به بوم و فرهنگ جزیره',
      'توقف در نقاط دنج و به‌دور از شلوغی تورهای عمومی',
    ],
    durationNoteEn: 'Route & duration tailored via Concierge (NEEDS OWNER INPUT)',
    durationNoteFa: 'مسیر و زمان دقیق بر اساس برنامه پیشنهادی کانسیرج',
  },
];

export const ISLAND_PLACES: IslandPlace[] = [
  {
    id: 'hara-forest',
    category: 'nature',
    nameEn: 'Hara Mangrove Forests',
    nameFa: 'جنگل‌های دریایی حرا',
    summaryEn:
      'A protected intertidal coastal forest on Qeshm’s northwest channel where Avicennia marina trees thrive in tidal seawater.',
    summaryFa:
      'جنگل دریایی حفاظت‌شده در شمال‌غربی قشم که درختان آن در آب شور جزر و مدی رشد می‌کنند و زیستگاه پرندگان مهاجر است.',
    factEn: 'Protected biosphere reserve · Northwestern Qeshm coast',
    factFa: 'ذخیره‌گاه زیست‌کره حفاظت‌شده · کرانه شمال‌غربی قشم',
    mapX: 330,
    mapY: 165,
    image: SITE_IMAGES.mangroveLenj,
  },
  {
    id: 'chahkooh',
    category: 'nature',
    nameEn: 'Chahkooh Canyon',
    nameFa: 'تنگه چاهکوه',
    summaryEn:
      'A dramatic narrow sedimentary gorge in western Qeshm carved by rainwater and erosion, famous for sculpted stone walls and historic rainwater wells.',
    summaryFa:
      'دره‌ای صخره‌ای و کم‌عرض در غرب جزیره قشم که در اثر فرسایش آب و باد شکل گرفته و دارای چاه‌های سنگی جمع‌آوری آب باران است.',
    factEn: 'Qeshm UNESCO Global Geopark · Western Qeshm',
    factFa: 'ژئوپارک جهانی یونسکو · بخش غربی قشم',
    mapX: 195,
    mapY: 225,
    image: SITE_IMAGES.desertCanyon,
  },
  {
    id: 'stars-valley',
    category: 'nature',
    nameEn: 'Stars Valley (Darreh-ye Setareh-ha)',
    nameFa: 'دره ستارگان',
    summaryEn:
      'Wind- and rain-sculpted sandstone pillars and corridors located near Berkeh-ye Khalaf village on the southern side of Qeshm Island.',
    summaryFa:
      'ستون‌ها و سازندهای فرسایشی ماسه‌سنگی در نزدیکی روستای برکه خلف در جنوب جزیره قشم.',
    factEn: 'Geopark geosite · Southern coast near Berkeh-ye Khalaf',
    factFa: 'سایت ژئوپارک قشم · نزدیکی روستای برکه خلف',
    mapX: 595,
    mapY: 265,
    image: SITE_IMAGES.desertCanyon,
  },
  {
    id: 'naz-islands',
    category: 'coast',
    nameEn: 'Naz Islands Tidal Spit',
    nameFa: 'جزایر ناز',
    summaryEn:
      'Flat-topped rocky tidal islets off Qeshm’s southeastern shore connected to the mainland by a walkable sandbar during low tide.',
    summaryFa:
      'صخره‌های مسطح ساحلی در جنوب‌شرقی قشم که هنگام جزر کامل، باریکه‌ای شنی آن‌ها را به ساحل متصل می‌کند.',
    factEn: 'Low-tide natural sandbar · Southeastern Qeshm shoreline',
    factFa: 'مسیر شنی طبیعی در زمان جزر · کرانه جنوب‌شرقی قشم',
    mapX: 675,
    mapY: 250,
    image: SITE_IMAGES.heroVilla,
  },
  {
    id: 'laft-port',
    category: 'culture',
    nameEn: 'Historic Port of Laft',
    nameFa: 'بندر تاریخی لافت',
    summaryEn:
      'A serene coastal village known for traditional windcatchers (badgirs), stone wells (Tala Wells), and historic Lenj boat-building heritage.',
    summaryFa:
      'بندر کهن و آرام قشم با بادگیرهای سنتی، چاه‌های تاریخی تلا و فرهنگ دریانوردی و لنج‌سازی بومی.',
    factEn: 'Living heritage village · Northern coast facing Hara',
    factFa: 'بافت تاریخی و بادگیرها · کرانه شمالی رو به حرا',
    mapX: 430,
    mapY: 162,
    image: SITE_IMAGES.mangroveLenj,
  },
  {
    id: 'hengam-strait',
    category: 'coast',
    nameEn: 'Hengam Strait & Southern Waters',
    nameFa: 'آب‌های تنگه هنگام و کرانه جنوبی',
    summaryEn:
      'Clear southern waters between Qeshm and Hengam Island, celebrated for calm morning crossings, coral shoals, and coastal stillness.',
    summaryFa:
      'آب‌های زلال میان قشم و جزیره هنگام در کرانه جنوبی، شناخته‌شده برای آرامش صبحگاهی و طبیعت بکر دریایی.',
    factEn: 'Southern coastal passage · Persian Gulf',
    factFa: 'گذرگاه دریایی جنوب قشم · خلیج فارس',
    mapX: 505,
    mapY: 345,
    image: SITE_IMAGES.sunriseYoga,
  },
];

export const GALLERY_MEDIA: VillaMediaAsset[] = [
  {
    id: 'gal-1',
    src: SITE_IMAGES.heroVilla,
    isConcept: true,
    category: 'architecture',
    aspect: '16/9',
    titleEn: 'Coastal Stone Sanctuary at Dusk',
    titleFa: 'نمای بیرونی و استخر در گرگ‌ومیش',
    captionEn: 'Concept architectural exterior framing sea cliff and twilight water.',
    captionFa: 'رندر مفهومی نمای ساحلی ویلا در هم‌جواری صخره و دریا.',
  },
  {
    id: 'gal-2',
    src: SITE_IMAGES.interiorLiving,
    isConcept: true,
    category: 'architecture',
    aspect: '4/3',
    titleEn: 'Travertine & Plaster Living Hall',
    titleFa: 'فضای نشیمن با سنگ تراورتن و گچ‌بری آرام',
    captionEn: 'Concept interior study with warm ivory stone and desert horizon glazing.',
    captionFa: 'مطالعه مفهومی فضای داخلی با نور طبیعی و چشم‌انداز افق.',
  },
  {
    id: 'gal-3',
    src: SITE_IMAGES.poolSauna,
    isConcept: true,
    category: 'pool-sauna',
    aspect: '4/3',
    titleEn: 'Outdoor Pool & Cedar Steam Sauna',
    titleFa: 'استخر روباز و سونا بخار چوب سدر',
    captionEn: 'Concept pavilion uniting volcanic stone terrace, lap pool, and steam room.',
    captionFa: 'رندر مفهومی استخر روباز و کلبه سونا در کنار سنگ‌های بومی.',
  },
  {
    id: 'gal-4',
    src: SITE_IMAGES.mangroveLenj,
    isConcept: false,
    category: 'nature',
    aspect: '4/3',
    titleEn: 'Hara Mangrove Channels & Lenj Craft',
    titleFa: 'گذرگاه‌های حرا و لنج سنتی',
    captionEn: 'Morning mist over Qeshm’s northern mangrove waterways.',
    captionFa: 'مه صبحگاهی بر فراز آبراه‌های جنگل حرا در شمال قشم.',
  },
  {
    id: 'gal-5',
    src: SITE_IMAGES.desertCanyon,
    isConcept: false,
    category: 'nature',
    aspect: '4/3',
    titleEn: 'Sculpted Qeshm Sandstone',
    titleFa: 'سازندهای ماسه‌سنگی ژئوپارک قشم',
    captionEn: 'Late afternoon amber light across coastal desert canyons.',
    captionFa: 'نور گرم عصرگاهی بر صخره‌های فرسایشی جنوب جزیره.',
  },
  {
    id: 'gal-6',
    src: SITE_IMAGES.sunriseYoga,
    isConcept: true,
    category: 'wellness',
    aspect: '4/3',
    titleEn: 'Sunrise Sea-Facing Wellness Terrace',
    titleFa: 'تراس مدیتیشن و یوگا در طلوع آفتاب',
    captionEn: 'Concept morning stillness terrace facing the Persian Gulf.',
    captionFa: 'تراس مفهومی آرامش و تمرینات صبحگاهی رو به خلیج فارس.',
  },
];
