/* =============================================================================
   ANATOMA 3D PRO — MEDICAL ANATOMY DATABASE, PRE-LAB PRESETS & TA2 UTILITIES
   ============================================================================= */

export const ANATOMY_DB = {
  // ======================== SKELETAL SYSTEM (20) =========================
  cranium: {
    en: 'Cranium (Skull)', latin: 'Cranium', ta2: '404', ar: 'الجمجمة (القحف)',
    system: 'skeletal', region: 'Head & Neck',
    type: 'Flat & Irregular Bones (عظام مسطحة وغير منتظمة)',
    articulations: 'Atlanto-occipital joint (C1), Temporomandibular joint (TMJ)',
    landmarks: 'Glabella, Supraorbital notch, External occipital protuberance, Mastoid process, Zygomatic arch, Foramen magnum',
    attachments: 'Temporalis, Masseter (zygomatic arch), Sternocleidomastoid (mastoid process), Trapezius (superior nuchal line)',
    clinical: 'الـ Pterion هو أضعف نقطة في جدار الجمجمة؛ إصابته قد تمزق الشريان السحائي الأوسط (Middle Meningeal Artery) مسببة نزيفاً فوق الجافية (Epidural Hematoma).'
  },
  mandible: {
    en: 'Mandible', latin: 'Mandibula', ta2: '839', ar: 'عظم الفك السفلي',
    system: 'skeletal', region: 'Head & Neck',
    type: 'Irregular Bone (عظم غير منتظم — الوحيد المتحرك في الجمجمة)',
    articulations: 'Temporomandibular joint (TMJ) with temporal bone',
    landmarks: 'Mandibular condyle, Coronoid process, Ramus, Angle, Body, Mental foramen, Mandibular foramen',
    attachments: 'Masseter (angle/ramus), Temporalis (coronoid process), Medial & Lateral Pterygoids',
    clinical: 'بسبب شكلها الحلقي، غالباً ما تحدث كسور الفك السفلي في مكانين (Bilateral fracture). يُجرى تخدير العصب السنخي السفلي (Inferior Alveolar Nerve Block) عند الـ Lingula.'
  },
  cervical_vertebrae: {
    en: 'Cervical Vertebrae (C1–C7)', latin: 'Vertebrae cervicales', ta2: '1036', ar: 'الفقرات العنقية (C1–C7)',
    system: 'skeletal', region: 'Head & Neck',
    type: 'Irregular Bones (7 فقرات)',
    articulations: 'Atlanto-occipital, Atlanto-axial (dens of C2), Intervertebral & Facet joints',
    landmarks: 'Foramen transversarium (يمر عبره الشريان الفقري), Bifid spinous processes (C2–C6), Atlas (C1), Axis (C2), Vertebra prominens (C7)',
    attachments: 'Sternocleidomastoid, Trapezius, Scalene muscles, Splenius capitis, Erector spinae',
    clinical: 'كسر Jefferson يحدث في فقرة Atlas (C1) نتيجة ضغط محوري؛ وكسر Hangman يصيب عنق Axis (C2). إصابة C3-C5 تؤثر على العصب الحجابي (Phrenic nerve) والتنفس.'
  },
  thoracic_vertebrae: {
    en: 'Thoracic Vertebrae (T1–T12)', latin: 'Vertebrae thoracicae', ta2: '1065', ar: 'الفقرات الصدرية (T1–T12)',
    system: 'skeletal', region: 'Back',
    type: 'Irregular Bones (12 فقرة)',
    articulations: 'Costovertebral & Costotransverse joints with ribs 1–12; Intervertebral joints',
    landmarks: 'Heart-shaped vertebral bodies, Costal demifacets, Long downward-sloping spinous processes',
    attachments: 'Trapezius, Latissimus dorsi, Rhomboids, Erector spinae',
    clinical: 'التحدب الصدري المفرط (Hyperkyphosis) شائع لدى كبار السن المصابين بهشاشة العظام نتيجة كسور الانضغاط (Compression fractures).'
  },
  lumbar_vertebrae: {
    en: 'Lumbar Vertebrae (L1–L5)', latin: 'Vertebrae lumbales', ta2: '1078', ar: 'الفقرات القطنية (L1–L5)',
    system: 'skeletal', region: 'Back',
    type: 'Irregular Bones (5 فقرات ضخمة حاملة للوزن)',
    articulations: 'Intervertebral discs, Sagittal facet joints, Lumbosacral joint (L5–S1)',
    landmarks: 'Large kidney-shaped bodies, Thick quadrilateral spinous processes, Mammillary processes',
    attachments: 'Erector spinae, Psoas major, Quadratus lumborum, Latissimus dorsi (via thoracolumbar fascia)',
    clinical: 'يُجرى البزل القطني (Lumbar Puncture) عند مستوى L3/L4 أو L4/L5 (مستوى خط Tuffier بين قمتي الحرقفة) لتجنب إصابة الحبل الشوكي الذي ينتهي عند L1/L2.'
  },
  sacrum: {
    en: 'Sacrum & Coccyx', latin: 'Os sacrum', ta2: '1086', ar: 'عظم العجز والعصعص',
    system: 'skeletal', region: 'Back',
    type: 'Irregular Triangular Bone (5 فقرات ملتحمة)',
    articulations: 'Lumbosacral joint (L5), Sacroiliac (SI) joints bilaterally, Sacrococcygeal joint',
    landmarks: 'Sacral promontory, Anterior & Posterior sacral foramina, Median sacral crest, Sacral hiatus',
    attachments: 'Gluteus maximus, Piriformis, Erector spinae, Iliacus',
    clinical: 'فتحة العجز السفلية (Sacral hiatus) تُستخدم للتخدير الذيلي فوق الجافية (Caudal Epidural Anesthesia) في حالات الولادة وعمليات العجان.'
  },
  sternum: {
    en: 'Sternum', latin: 'Sternum', ta2: '1129', ar: 'عظم القص',
    system: 'skeletal', region: 'Thorax',
    type: 'Flat Bone (يتكون من Manubrium, Body, Xiphoid process)',
    articulations: 'Sternoclavicular joints, Sternocostal joints (Costal cartilages 1–7)',
    landmarks: 'Jugular (Suprasternal) notch, Sternal angle (Angle of Louis at T4/T5), Xiphisternal junction (T9)',
    attachments: 'Pectoralis major, Sternocleidomastoid (manubrium), Rectus abdominis (xiphoid), Diaphragm',
    clinical: 'زاوية لويس (Sternal Angle) معلم تشريحي ذهبي: توازي الضلع الثاني، وتفرع القصبة الهوائية (Carina)، وبداية ونهاية قوس الأبهر عند مستوى T4/T5.'
  },
  rib_cage: {
    en: 'Rib Cage (Costae I–XII)', latin: 'Cavea thoracis / Costae', ta2: '1116', ar: 'القفص الصدري والأضلاع',
    system: 'skeletal', region: 'Thorax',
    type: 'Flat Curved Bones (7 أضلاع حقيقية، 3 كاذبة، 2 عائمة)',
    articulations: 'Costovertebral joints posteriorly, Costochondral & Sternocostal anteriorly',
    landmarks: 'Head, Neck, Tubercle, Angle of rib, Subcostal groove (تضم الحزمة الوعائية العصبية VAN)',
    attachments: 'Intercostal muscles, Serratus anterior, Pectoralis major & minor, External oblique, Diaphragm',
    clinical: 'عند إدخال أنبوب صدري (Chest Tube) يُدخل فوق الحافة العلوية للضلع لتجنب إصابة الحزمة العصبية الوعائية (Vein-Artery-Nerve) المارة في الأخدود تحت الضلع.'
  },
  clavicle: {
    en: 'Clavicle', latin: 'Clavicula', ta2: '1157', ar: 'عظم الترقوة',
    system: 'skeletal', region: 'Upper Limb',
    type: 'Modified Long Bone (أول عظم يتعظم في الجنين بدون تجويف نخاعي)',
    articulations: 'Sternoclavicular joint (medially), Acromioclavicular joint (laterally)',
    landmarks: 'Sternal end, Acromial end, Conoid tubercle, Trapezoid line, Subclavian groove',
    attachments: 'Deltoid, Trapezius, Pectoralis major, Sternocleidomastoid, Subclavius',
    clinical: 'أكثر عظام الجسم تعرضاً للكسر؛ يحدث الكسر غالباً عند التقاء الثلثين الإنسيين بالثلث الوحشي، وقد يهدد الأوعية تحت الترقوة أو الضفيرة العضدية.'
  },
  scapula: {
    en: 'Scapula', latin: 'Scapula', ta2: '1165', ar: 'عظم لوح الكتف',
    system: 'skeletal', region: 'Upper Limb',
    type: 'Flat Triangular Bone (عظم مسطح مثلث)',
    articulations: 'Glenohumeral joint (Glenoid cavity), Acromioclavicular joint',
    landmarks: 'Spine of scapula, Acromion, Coracoid process, Glenoid cavity, Supraspinous & Infraspinous fossae',
    attachments: 'Trapezius, Deltoid, Rotator cuff muscles, Serratus anterior, Biceps & Triceps (long heads), Pectoralis minor',
    clinical: 'إصابة العصب الصدري الطويل (Long Thoracic Nerve) تشل عضلة Serratus Anterior مسببة تَجَنُّح لوح الكتف (Winged Scapula).'
  },
  humerus: {
    en: 'Humerus', latin: 'Humerus', ta2: '1191', ar: 'عظم العضد',
    system: 'skeletal', region: 'Upper Limb',
    type: 'Long Bone (عظم طويل)',
    articulations: 'Glenohumeral joint (Shoulder), Humeroulnar & Humeroradial joints (Elbow)',
    landmarks: 'Head, Surgical neck, Greater & Lesser tubercles, Deltoid tuberosity, Radial (spiral) groove, Medial & Lateral epicondyles',
    attachments: 'Deltoid, Pectoralis major, Latissimus dorsi, Rotator cuff, Brachialis, Triceps, Forearm flexors/extensors',
    clinical: 'قاعدة الأعصاب الثلاثة للعضد: كسر Surgical neck يصيب Axillary nerve؛ كسر Mid-shaft يصيب Radial nerve (Wrist Drop)؛ كسر Medial epicondyle يصيب Ulnar nerve.'
  },
  radius: {
    en: 'Radius', latin: 'Radius', ta2: '1226', ar: 'عظم الكعبرة',
    system: 'skeletal', region: 'Upper Limb',
    type: 'Long Bone (العظم الوحشي للساعد)',
    articulations: 'Humeroradial, Proximal & Distal Radioulnar, Radiocarpal (Wrist) joints',
    landmarks: 'Radial head, Radial tuberosity, Styloid process of radius, Lister tubercle (dorsal tubercle)',
    attachments: 'Biceps brachii (radial tuberosity), Pronator teres, Brachioradialis (styloid process), Supinator',
    clinical: 'كسر Colles هو كسر في النهاية البعيدة للكعبرة مع انزياح خلفي (تشوه شوكة العشاء Dinner-fork deformity) شائع عند السقوط على يد ممدودة (FOOSH).'
  },
  ulna: {
    en: 'Ulna', latin: 'Ulna', ta2: '1245', ar: 'عظم الزند',
    system: 'skeletal', region: 'Upper Limb',
    type: 'Long Bone (العظم الإنسي للساعد)',
    articulations: 'Humeroulnar (hinge of elbow), Proximal & Distal Radioulnar joints',
    landmarks: 'Olecranon process, Trochlear notch, Coronoid process, Ulnar tuberosity, Ulnar head & styloid process',
    attachments: 'Triceps brachii (olecranon), Brachialis (coronoid/tuberosity), Flexor & Extensor carpi ulnaris',
    clinical: 'كسر Monteggia هو كسر في الثلث القريب للزند مصحوباً بخلع رأس الكعبرة؛ بينما كسر Galeazzi هو كسر في الكعبرة مع خلع المفصل الكعبري الزندي البعيد.'
  },
  hand_bones: {
    en: 'Hand Bones (Carpals, Metacarpals & Phalanges)', latin: 'Ossa manus', ta2: '1264', ar: 'عظام اليد والرسغ والأصابع',
    system: 'skeletal', region: 'Upper Limb',
    type: 'Short Bones (8 Carpals) & Miniature Long Bones (5 Metacarpals, 14 Phalanges)',
    articulations: 'Radiocarpal, Intercarpal, Carpometacarpal (CMC), MCP, PIP, DIP joints',
    landmarks: 'Scaphoid (anatomical snuffbox), Lunate, Pisiform, Hook of hamate, Metacarpal heads',
    attachments: 'Forearm flexor/extensor tendons, Thenar, Hypothenar, Lumbricals & Interossei',
    clinical: 'كسر عظم الزورقي (Scaphoid) هو الأشيع بين عظام الرسغ ويظهر بألم في الـ Anatomical Snuffbox مع خطر النخر اللاوعائي (Avascular Necrosis) بسبب التروية الراجعة.'
  },
  pelvis: {
    en: 'Pelvis / Hip Bone (Os Coxae)', latin: 'Os coxae', ta2: '1324', ar: 'عظم الحوض (الحرقفة والورك والعانة)',
    system: 'skeletal', region: 'Lower Limb',
    type: 'Irregular Flat Bone (التحام Ilium + Ischium + Pubis عند Acetabulum)',
    articulations: 'Sacroiliac joint, Pubic symphysis, Hip joint (Acetabulum with Femoral head)',
    landmarks: 'Iliac crest, ASIS, AIIS, PSIS, Ischial tuberosity, Ischial spine, Obturator foramen, Acetabulum',
    attachments: 'Gluteus maximus/medius, Sartorius (ASIS), Rectus femoris (AIIS), Hamstrings (ischial tuberosity), Adductors, Abdominal obliques',
    clinical: 'القمة الحرقفية (Iliac crest) مصدر رئيسي لخزعة نخاع العظم (Bone Marrow Biopsy). الشوكة الوركية (Ischial spine) مرجع لتخدير العصب الفرجي (Pudendal Nerve Block).'
  },
  femur: {
    en: 'Femur', latin: 'Femur', ta2: '1384', ar: 'عظم الفخذ',
    system: 'skeletal', region: 'Lower Limb',
    type: 'Long Bone (أطول وأقوى عظم في جسم الإنسان)',
    articulations: 'Hip joint (Femoral head + Acetabulum), Knee joint (Condyles + Tibia & Patella)',
    landmarks: 'Head (fovea capitis), Neck, Greater & Lesser trochanters, Linea aspera, Adductor tubercle, Medial & Lateral condyles',
    attachments: 'Gluteus medius (greater trochanter), Iliopsoas (lesser trochanter), Quadriceps, Adductors, Gastrocnemius',
    clinical: 'كسر عنق الفخذ داخل المحفظة (Intracapsular neck fracture) قد يقطع الشرايين الدوارة الإنسية (Medial Femoral Circumflex Artery) مسبباً نخر رأس الفخذ وتظهر الساق قصيرة ومدوّرة للخارج.'
  },
  patella: {
    en: 'Patella', latin: 'Patella', ta2: '1422', ar: 'عظم الرضفة (الصابونة)',
    system: 'skeletal', region: 'Lower Limb',
    type: 'Largest Sesamoid Bone (أكبر عظم سمسماني في الجسم)',
    articulations: 'Patellofemoral joint (ينزلق على البكرة الفخذية Trochlea)',
    landmarks: 'Base (superior), Apex (inferior), Medial & Lateral articular facets',
    attachments: 'Quadriceps femoris tendon (superiorly) & Patellar ligament (inferiorly to tibial tuberosity)',
    clinical: 'تعمل كبكرة ميكانيكية تزيد ذراع عزم عضلة Quadriceps بنسبة 30%. الخلع الرضفي يحدث غالباً للوحشي (Lateral dislocation) بسبب زاوية Q.'
  },
  tibia: {
    en: 'Tibia', latin: 'Tibia', ta2: '1429', ar: 'عظم الظنبوب (الساق الإنسي)',
    system: 'skeletal', region: 'Lower Limb',
    type: 'Long Bone (العظم الحامل للوزن في الساق)',
    articulations: 'Knee joint (Tibial plateau), Superior & Inferior Tibiofibular, Ankle (Talocrural) joint',
    landmarks: 'Medial & Lateral condyles, Tibial tuberosity, Anterior crest (Shin), Soleal line, Medial malleolus',
    attachments: 'Patellar ligament, Pes anserinus (Sartorius, Gracilis, Semitendinosus), Tibialis anterior, Soleus',
    clinical: 'لأن سطحه الأمامي الإنسي تحت الجلد مباشرة، فإن كسور الظنبوب هي الأشيع في الكسور المفتوحة (Open Fractures) ومتلازمة الحيز الأمامي (Compartment Syndrome).'
  },
  fibula: {
    en: 'Fibula', latin: 'Fibula', ta2: '1458', ar: 'عظم الشظية (الساق الوحشي)',
    system: 'skeletal', region: 'Lower Limb',
    type: 'Long Slender Bone (لا يحمل وزناً رئيسياً بل يثبت الكاحل ومرتكز للعضلات)',
    articulations: 'Proximal & Distal Tibiofibular joints, Talocrural (Ankle) joint via Lateral malleolus',
    landmarks: 'Head of fibula, Neck of fibula, Lateral malleolus',
    attachments: 'Biceps femoris (head), Fibularis longus & brevis, Soleus, Tibialis posterior',
    clinical: 'يلتف العصب الشظوي المشترك (Common Fibular Nerve) حول عنق الشظية؛ إصابته تسبب سقوط القدم (Foot Drop) ومشية الخطوة العالية (Steppage Gait).'
  },
  foot_bones: {
    en: 'Foot Bones (Tarsals, Metatarsals & Phalanges)', latin: 'Ossa pedis', ta2: '1475', ar: 'عظام القدم والكاحل',
    system: 'skeletal', region: 'Lower Limb',
    type: '7 Tarsals (Talus, Calcaneus, Navicular, Cuboid, 3 Cuneiforms), 5 Metatarsals, 14 Phalanges',
    articulations: 'Talocrural (Ankle), Subtalar, Transverse tarsal, Tarsometatarsal, MTP & IP joints',
    landmarks: 'Calcaneal tuberosity, Sustentaculum tali, Tuberosity of 5th metatarsal, Longitudinal & Transverse arches',
    attachments: 'Achilles tendon (Calcaneus), Tibialis anterior (Medial cuneiform & 1st MT), Plantar aponeurosis',
    clinical: 'كسر Jones يصيب قاعدة المشط الخامس؛ بينما كسر March هو كسر إجهاد في المشط الثاني أو الثالث لدى الرياضيين والجنود.'
  },

  // ======================== MUSCULAR SYSTEM (30) =========================
  temporalis: {
    en: 'Temporalis', latin: 'Musculus temporalis', ta2: '2108', ar: 'العضلة الصدغية',
    system: 'muscular', region: 'Head & Neck',
    origin: 'Temporal fossa & deep surface of temporal fascia',
    insertion: 'Coronoid process & anterior border of ramus of mandible',
    nerve: 'Deep temporal branches of Mandibular nerve (CN V3)',
    blood: 'Deep temporal arteries (from Maxillary artery) & Middle temporal artery',
    action: 'Elevates mandible (closes jaw); posterior fibers retract mandible',
    clinical: 'عضلة مضغ رئيسية؛ اختبار سلامة العصب الخامس الحركي (CN V3) يتم بجس تقلص الصدغية والماضغة أثناء إطباق الأسنان.'
  },
  masseter: {
    en: 'Masseter', latin: 'Musculus masseter', ta2: '2105', ar: 'العضلة الماضغة',
    system: 'muscular', region: 'Head & Neck',
    origin: 'Inferior border & medial surface of Zygomatic arch',
    insertion: 'Lateral surface of Ramus & Angle of mandible',
    nerve: 'Masseteric nerve (branch of Mandibular nerve, CN V3)',
    blood: 'Masseteric artery (branch of Maxillary artery)',
    action: 'Powerfully elevates mandible (clenching) and assists in protrusion',
    clinical: 'يمر القناة النكفية (Parotid duct / Stensen duct) سطحياً فوق العضلة الماضغة قبل أن تخترق عضلة Buccinator مقابل الضرس العلوي الثاني.'
  },
  sternocleidomastoid: {
    en: 'Sternocleidomastoid (SCM)', latin: 'Musculus sternocleidomastoideus', ta2: '2146', ar: 'العضلة القصية الترقوية الخشائية',
    system: 'muscular', region: 'Head & Neck',
    origin: 'Sternal head: Manubrium of sternum • Clavicular head: Medial 1/3 of clavicle',
    insertion: 'Mastoid process of temporal bone & lateral half of superior nuchal line',
    nerve: 'Spinal Accessory nerve (CN XI — motor); C2–C3 (proprioception)',
    blood: 'Occipital artery & Superior thyroid artery',
    action: 'Unilateral: Ipsilateral lateral flexion + Contralateral rotation • Bilateral: Flexes neck',
    clinical: 'تقسم العنق إلى المثلث الأمامي والخلفي. تقلصها الخلقي يسبب الصعر (Torticollis). لاختبار CN XI اطلب من المريض إدارة رأسه ضد مقاومة (العضلة المقابلة تنقبض).'
  },
  trapezius: {
    en: 'Trapezius', latin: 'Musculus trapezius', ta2: '2342', ar: 'العضلة شبه المنحرفة',
    system: 'muscular', region: 'Back',
    origin: 'External occipital protuberance, Nuchal ligament, Spinous processes of C7–T12',
    insertion: 'Lateral 1/3 of clavicle, Acromion, and Spine of scapula',
    nerve: 'Spinal Accessory nerve (CN XI — motor); C3–C4 (proprioception)',
    blood: 'Transverse cervical artery (from Thyrocervical trunk)',
    action: 'Upper fibers: Elevate scapula • Middle: Retract • Lower: Depress • Upper+Lower: Upward rotation (abduction >90°)',
    clinical: 'إصابة العصب الإضافي (CN XI) في المثلث الخلفي للعنق تسبب سقوط الكتف (Shoulder Droop) وضعف رفع الكتفين (Shrugging) وصعوبة رفع الذراع فوق الرأس.'
  },
  pectoralis_major: {
    en: 'Pectoralis Major', latin: 'Musculus pectoralis major', ta2: '2348', ar: 'العضلة الصدرية الكبرى',
    system: 'muscular', region: 'Thorax',
    origin: 'Clavicular head: Medial half of clavicle • Sternocostal head: Sternum, Costal cartilages 1–6, External oblique aponeurosis',
    insertion: 'Lateral lip of Intertubercular (bicipital) sulcus of humerus',
    nerve: 'Lateral pectoral nerve (C5–C7) & Medial pectoral nerve (C8–T1)',
    blood: 'Pectoral branch of Thoracoacromial trunk & Perforating branches of Internal thoracic artery',
    action: 'Adduction & Medial rotation of humerus; Clavicular head flexes arm; Sternocostal head extends flexed arm',
    clinical: 'غياب الرأس القصي الضلعي خلقياً هو السمة المميزة لمتلازمة بولاند (Poland Syndrome). تُشكل الحافة السفلية للعضلة الطية الإبطية الأمامية.'
  },
  pectoralis_minor: {
    en: 'Pectoralis Minor', latin: 'Musculus pectoralis minor', ta2: '2352', ar: 'العضلة الصدرية الصغرى',
    system: 'muscular', region: 'Thorax',
    origin: 'Anterior surfaces of Ribs 3–5 (near costal cartilages)',
    insertion: 'Medial border and superior surface of Coracoid process of scapula',
    nerve: 'Medial pectoral nerve (C8–T1 — pierces pectoralis minor)',
    blood: 'Pectoral branch of Thoracoacromial artery',
    action: 'Protracts & depresses scapula; stabilizes scapula against thoracic wall; accessory muscle of inspiration',
    clinical: 'معلم جراحي رئيسي يقسم الشريان الإبطي (Axillary Artery) إلى 3 أجزاء: الجزء الأول (أعلاها)، الثاني (خلفها)، الثالث (أسفلها).'
  },
  deltoid: {
    en: 'Deltoid', latin: 'Musculus deltoideus', ta2: '2486', ar: 'العضلة الدالية (الكتفية)',
    system: 'muscular', region: 'Upper Limb',
    origin: 'Lateral 1/3 of clavicle, Acromion, and Spine of scapula',
    insertion: 'Deltoid tuberosity of humerus',
    nerve: 'Axillary nerve (C5–C6)',
    blood: 'Posterior circumflex humeral artery & Deltoid branch of Thoracoacromial artery',
    action: 'Anterior: Flexion & medial rotation • Middle (acromial): Abduction 15°–90° • Posterior: Extension & lateral rotation',
    clinical: 'إصابة العصب الإبطي (بعد خلع الكتف الأمامي أو كسر Surgical neck) تسبب ضمور الدالية (Flattened shoulder) وفقدان الإحساس في منطقة "Regimental Badge" على الوجه الوحشي للكتف.'
  },
  infraspinatus: {
    en: 'Infraspinatus', latin: 'Musculus infraspinatus', ta2: '2492', ar: 'العضلة تحت الشوكة (الكفة المدورة)',
    system: 'muscular', region: 'Back',
    origin: 'Infraspinous fossa of scapula',
    insertion: 'Middle facet of Greater tubercle of humerus',
    nerve: 'Suprascapular nerve (C5–C6)',
    blood: 'Suprascapular & Circumflex scapular arteries',
    action: 'Primary Lateral (External) rotator of shoulder; stabilizes humeral head in glenoid cavity (Rotator Cuff)',
    clinical: 'واحدة من عضلات الكفة المدورة الأربعة (SITS: Supraspinatus, Infraspinatus, Teres minor, Subscapularis). تمزقها يضعف التدوير الخارجي للذراع.'
  },
  biceps_brachii: {
    en: 'Biceps Brachii', latin: 'Musculus biceps brachii', ta2: '2500', ar: 'العضلة ذات الرأسين العضدية',
    system: 'muscular', region: 'Upper Limb',
    origin: 'Long head: Supraglenoid tubercle of scapula • Short head: Apex of Coracoid process',
    insertion: 'Radial tuberosity & Fascia of forearm via Bicipital aponeurosis (Lacertus fibrosus)',
    nerve: 'Musculocutaneous nerve (C5–C6)',
    blood: 'Muscular branches of Brachial artery',
    action: 'Powerful Supinator of flexed forearm; Flexes elbow & weakly flexes shoulder',
    clinical: 'تمزق وتر الرأس الطويل يسبب "علامة بوباي" (Popeye Deformity). فحص منعكس ذات الرأسين (Biceps Reflex) يختبر الجذرين العصبيين C5–C6.'
  },
  brachialis: {
    en: 'Brachialis', latin: 'Musculus brachialis', ta2: '2504', ar: 'العضلة العضدية',
    system: 'muscular', region: 'Upper Limb',
    origin: 'Distal half of anterior surface of Humerus',
    insertion: 'Coronoid process & Ulnar tuberosity',
    nerve: 'Musculocutaneous nerve (C5–C6); small lateral part by Radial nerve (C7)',
    blood: 'Brachial & Radial recurrent arteries',
    action: 'Primary & strongest flexor of elbow joint in all forearm positions (pronated or supinated)',
    clinical: 'تقع عميقاً تحت Biceps Brachii وتشكل أرضية الحفرة المرفقية (Cubital Fossa). لأنها ترتكز على الزند فلا دور لها في الكب أو الاستلقاء.'
  },
  triceps_brachii: {
    en: 'Triceps Brachii', latin: 'Musculus triceps brachii', ta2: '2505', ar: 'العضلة ذات الرؤوس الثلاثة العضدية',
    system: 'muscular', region: 'Upper Limb',
    origin: 'Long head: Infraglenoid tubercle • Lateral head: Posterior humerus above radial groove • Medial head: Posterior humerus below radial groove',
    insertion: 'Posterior surface of Olecranon process of ulna',
    nerve: 'Radial nerve (C6–C8)',
    blood: 'Profunda brachii (Deep brachial) artery',
    action: 'Chief Extensor of elbow joint; Long head also extends & adducts shoulder',
    clinical: 'منعكس الترايسبس (Triceps Reflex) يختبر الجذر العصبي C7. في كسر منتصف العضد، غالباً تبقى Triceps سليمة لأن فروع العصب الكعبري لها تنشأ أعلى الأخدود الحلزوني.'
  },
  brachioradialis: {
    en: 'Brachioradialis', latin: 'Musculus brachioradialis', ta2: '2527', ar: 'العضلة العضدية الكعبرية',
    system: 'muscular', region: 'Upper Limb',
    origin: 'Proximal 2/3 of Lateral supracondylar ridge of humerus',
    insertion: 'Lateral surface of distal Radius just proximal to styloid process',
    nerve: 'Radial nerve (C5–C6)',
    blood: 'Radial recurrent artery',
    action: 'Flexes elbow joint best in mid-pronated (hammer/handshake) position',
    clinical: 'استثناء مشهور في الامتحانات: تنتمي للمقصورة الخلفية للساعد ويعصبها Radial nerve، لكنها تقوم بثني المرفق (Elbow Flexion)! تشكل الحد الوحشي للحفرة المرفقية.'
  },
  forearm_flexors: {
    en: 'Forearm Flexor Compartment', latin: 'Musculi flexores antebrachii', ta2: '2510', ar: 'العضلات القابضة للساعد والرسغ',
    system: 'muscular', region: 'Upper Limb',
    origin: 'Common Flexor Origin: Medial epicondyle of humerus (Pronator teres, FCR, Palmaris longus, FCU, FDS)',
    insertion: 'Carpals, Metacarpals, and Middle/Distal phalanges of digits',
    nerve: 'Median nerve (C6–T1) for most • EXCEPT Flexor Carpi Ulnaris & medial half of FDP (Ulnar nerve C8–T1)',
    blood: 'Ulnar & Radial arteries (and Anterior interosseous artery)',
    action: 'Flexion of wrist & fingers; Pronation of forearm (Pronator teres & quadratus)',
    clinical: 'التهاب المنشأ المشترك عند اللقيمة الإنسية يسبب "مرفق لاعب الغولف" (Golfer’s Elbow). انضغاط العصب الناصف في النفق الرسغي يسبب Carpal Tunnel Syndrome.'
  },
  forearm_extensors: {
    en: 'Forearm Extensor Compartment', latin: 'Musculi extensores antebrachii', ta2: '2525', ar: 'العضلات الباسطة للساعد والرسغ',
    system: 'muscular', region: 'Upper Limb',
    origin: 'Common Extensor Origin: Lateral epicondyle of humerus (ECRL, ECRB, Extensor digitorum, ECU)',
    insertion: 'Dorsal bases of Metacarpals & Extensor expansions of phalanges',
    nerve: 'Radial nerve & Posterior Interosseous nerve (C6–C8)',
    blood: 'Posterior interosseous & Radial recurrent arteries',
    action: 'Extension of wrist & digits; Supination (Supinator muscle)',
    clinical: 'التهاب اللقيمة الوحشية (Lateral Epicondylitis) يُعرف بـ "مرفق لاعب التنس" (Tennis Elbow). شلل العصب الكعبري يؤدي إلى سقوط الرسغ (Wrist Drop).'
  },
  rectus_abdominis: {
    en: 'Rectus Abdominis', latin: 'Musculus rectus abdominis', ta2: '2364', ar: 'العضلة المستقيمة البطنية',
    system: 'muscular', region: 'Abdomen',
    origin: 'Pubic symphysis and Pubic crest',
    insertion: 'Xiphoid process and Costal cartilages of ribs 5–7',
    nerve: 'Thoracoabdominal nerves (Anterior rami of T7–T11) & Subcostal nerve (T12)',
    blood: 'Superior & Inferior Epigastric arteries (تفاغر هام داخل غمد المستقيمة)',
    action: 'Flexes trunk (lumbar spine), compresses abdominal viscera, stabilizes pelvis',
    clinical: 'مقسمة بـ 3–4 تقاطعات وترية (Tendinous intersections) تعطي مظهر الـ Six-pack. أسفل الخط المقوس (Arcuate line) يختفي الجدار الخلفي لغمد المستقيمة.'
  },
  external_oblique: {
    en: 'External Abdominal Oblique', latin: 'Musculus obliquus externus abdominis', ta2: '2369', ar: 'العضلة المائلة البطنية الخارجية',
    system: 'muscular', region: 'Abdomen',
    origin: 'External surfaces of Ribs 5–12 (interdigitating with Serratus anterior)',
    insertion: 'Linea alba, Pubic tubercle, and Anterior half of Iliac crest',
    nerve: 'Thoracoabdominal nerves (T7–T11) & Subcostal nerve (T12)',
    blood: 'Lower Posterior intercostal, Subcostal & Deep circumflex iliac arteries',
    action: 'Bilateral: Flexes trunk & compresses abdomen • Unilateral: Contralateral trunk rotation',
    clinical: 'اتجاه أليافها "كإدخال اليدين في الجيوب الأمامية". حافتها السفلية المطوية تشكل الرباط الإربي (Inguinal Ligament) وفتحة الحلقة الإربية السطحية.'
  },
  serratus_anterior: {
    en: 'Serratus Anterior', latin: 'Musculus serratus anterior', ta2: '2355', ar: 'العضلة المنشارية الأمامية',
    system: 'muscular', region: 'Thorax',
    origin: 'External surfaces of lateral parts of Ribs 1–8 (or 1–9)',
    insertion: 'Anterior surface of Medial border of scapula (especially inferior angle)',
    nerve: 'Long Thoracic nerve (C5–C7 — "C5, 6, 7 keep the wings from heaven")',
    blood: 'Lateral thoracic artery & Thoracodorsal artery',
    action: 'Protracts scapula (punching — "Boxer’s muscle"), holds scapula against rib cage, rotates glenoid upward (>90° abduction)',
    clinical: 'إصابة العصب الصدري الطويل أثناء استئصال العقد الإبطية أو وضع أنبوب صدري تؤدي إلى تَجَنُّح لوح الكتف (Winged Scapula) عند دفع الحائط.'
  },
  latissimus_dorsi: {
    en: 'Latissimus Dorsi', latin: 'Musculus latissimus dorsi', ta2: '2346', ar: 'العضلة الظهرية العريضة',
    system: 'muscular', region: 'Back',
    origin: 'Spinous processes of T7–L5, Thoracolumbar fascia, Iliac crest, and Inferior 3–4 ribs',
    insertion: 'Floor of Intertubercular (bicipital) sulcus of humerus ("Lady between two Majors")',
    nerve: 'Thoracodorsal nerve (C6–C8 — Posterior cord of brachial plexus)',
    blood: 'Thoracodorsal artery (branch of Subscapular artery)',
    action: 'Extends, adducts, and medially rotates humerus (climbing/swimming/pull-ups)',
    clinical: 'تُعرف بعضلة "السُعال" لأنها تنقبض بقوة أثناء السعال القسري، وتُستخدم شرائحها العضلية الوعائية بكثرة في الجراحة التجميلية والترميمية.'
  },
  erector_spinae: {
    en: 'Erector Spinae (Iliocostalis, Longissimus, Spinalis)', latin: 'Musculus erector spinae', ta2: '2264', ar: 'العضلات الناصبة للعمود الفقري',
    system: 'muscular', region: 'Back',
    origin: 'Posterior iliac crest, Posterior sacrum, Sacroiliac ligaments, & Lumbar/lower thoracic spinous processes',
    insertion: 'Angles of ribs, Transverse & Spinous processes of upper vertebrae, Mastoid process',
    nerve: 'Posterior (Dorsal) rami of spinal nerves',
    blood: 'Posterior intercostal, Lumbar & Lateral sacral arteries',
    action: 'Bilateral: Extends vertebral column & maintains upright posture • Unilateral: Lateral flexion of spine',
    clinical: 'تحفظ قاعدة "I Love Spine" ترتيب أعمدتها من الوحشي للإنسي: Iliocostalis, Longissimus, Spinalis. الإجهاد القطني غالباً يصيب هذه العضلات.'
  },
  gluteus_maximus: {
    en: 'Gluteus Maximus', latin: 'Musculus gluteus maximus', ta2: '2584', ar: 'العضلة الألوية الكبرى',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Posterior gluteal line of ilium, Dorsal sacrum & coccyx, Sacrotuberous ligament',
    insertion: 'Iliotibial (IT) tract (75%) and Gluteal tuberosity of femur (25%)',
    nerve: 'Inferior Gluteal nerve (L5–S2)',
    blood: 'Inferior & Superior Gluteal arteries',
    action: 'Most powerful Extensor of hip (rising from sitting, climbing stairs) & Lateral rotator of thigh',
    clinical: 'إصابة العصب الألوي السفلي تسبب صعوبة واضحة في صعود الدرج والنهوض من وضعية الجلوس (Gluteus Maximus Lurch).'
  },
  gluteus_medius: {
    en: 'Gluteus Medius', latin: 'Musculus gluteus medius', ta2: '2585', ar: 'العضلة الألوية الوسطى',
    system: 'muscular', region: 'Lower Limb',
    origin: 'External surface of Ilium between anterior and posterior gluteal lines',
    insertion: 'Lateral surface of Greater trochanter of femur',
    nerve: 'Superior Gluteal nerve (L4–S1)',
    blood: 'Superior Gluteal artery',
    action: 'Abducts and medially rotates thigh; keeps pelvis level during single-leg stance of gait',
    clinical: 'ضعفها أو إصابة العصب الألوي العلوي يسبب "علامة ترندلنبرغ" الإيجابية (Trendelenburg Sign): هبوط الحوض في الجهة المقابلة السليمة عند الوقوف على الساق المصابة. الحقن العضلي الآمن يُعطى في الربع العلوي الوحشي!'
  },
  sartorius: {
    en: 'Sartorius', latin: 'Musculus sartorius', ta2: '2600', ar: 'العضلة الخياطية',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Anterior Superior Iliac Spine (ASIS)',
    insertion: 'Superior part of medial surface of Tibia via Pes Anserinus ("Say Grace before Tea")',
    nerve: 'Femoral nerve (L2–L3)',
    blood: 'Femoral artery',
    action: 'Flexes, abducts, and laterally rotates hip; flexes knee (وضعية الجلوس متربعاً Cross-legged)',
    clinical: 'أطول عضلة في جسم الإنسان؛ تشكل الحد الوحشي للمثلث الفخذي (Femoral Triangle) وسقف قناة المقربات (Hunter’s Canal).'
  },
  rectus_femoris: {
    en: 'Rectus Femoris (Quadriceps)', latin: 'Musculus rectus femoris', ta2: '2602', ar: 'العضلة المستقيمة الفخذية',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Straight head: Anterior Inferior Iliac Spine (AIIS) • Reflected head: Ilium superior to acetabulum',
    insertion: 'Base of Patella → Patellar ligament → Tibial tuberosity',
    nerve: 'Femoral nerve (L2–L4)',
    blood: 'Lateral femoral circumflex artery (Descending branch)',
    action: 'Extends knee joint AND flexes hip joint (العضلة الوحيدة من رباعية الرؤوس التي تعبر مفصل الورك)',
    clinical: 'كسر قلعي (Avulsion fracture) في AIIS يحدث أحياناً لدى لاعبي كرة القدم الشباب أثناء ركل الكرة بقوة بسبب تقلص Rectus Femoris.'
  },
  vastus_lateralis: {
    en: 'Vastus Lateralis (Quadriceps)', latin: 'Musculus vastus lateralis', ta2: '2603', ar: 'العضلة المتسعة الوحشية',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Greater trochanter & Lateral lip of Linea aspera of femur',
    insertion: 'Base & lateral border of Patella → Tibial tuberosity',
    nerve: 'Femoral nerve (L2–L4)',
    blood: 'Lateral femoral circumflex artery',
    action: 'Powerful Extensor of knee joint',
    clinical: 'الموقع المفضل والأكثر أماناً للحقن العضلي (IM Injection) عند الرضع والأطفال الصغار ولحقن الإبينفرين الذاتي (EpiPen) لبعده عن الأعصاب والأوعية الكبرى.'
  },
  vastus_medialis: {
    en: 'Vastus Medialis (Quadriceps)', latin: 'Musculus vastus medialis', ta2: '2605', ar: 'العضلة المتسعة الإنسية',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Intertrochanteric line & Medial lip of Linea aspera of femur',
    insertion: 'Medial border of Patella → Tibial tuberosity',
    nerve: 'Femoral nerve (L2–L4)',
    blood: 'Femoral & Profunda femoris arteries',
    action: 'Extends knee joint; Oblique fibers (VMO) stabilize patella medially during terminal 15° of extension',
    clinical: 'تضمر ألياف VMO بسرعة بعد إصابات الركبة، وضعفها يؤدي إلى انحراف الرضفة للوحشي وآلام رضفية فخذية (Patellofemoral Pain Syndrome).'
  },
  adductors: {
    en: 'Adductor Longus & Magnus', latin: 'Musculi adductores femoris', ta2: '2611', ar: 'العضلات المقربة للفخذ',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Body & Inferior ramus of Pubis, Ischial ramus & Ischial tuberosity (hamstring part of Magnus)',
    insertion: 'Linea aspera & Adductor tubercle of femur',
    nerve: 'Obturator nerve (L2–L4); Hamstring part of Adductor Magnus by Tibial division of Sciatic nerve (L4)',
    blood: 'Profunda femoris & Obturator arteries',
    action: 'Adduction of thigh; stabilizes pelvis during walking',
    clinical: 'فتحة Adductor Hiatus في وتر المقربة الكبرى يمر من خلالها الشريان والوريد الفخذيان ليصبحا الشريان والوريد المأبضيين (Popliteal vessels).'
  },
  hamstrings: {
    en: 'Hamstrings (Biceps Femoris, Semitendinosus & Semimembranosus)', latin: 'Musculi posteriores femoris', ta2: '2618', ar: 'العضلات المأبضية الخلفية للفخذ',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Ischial tuberosity (Short head of Biceps femoris arises from Linea aspera)',
    insertion: 'Head of fibula (Biceps femoris) • Medial proximal tibia (Semitendinosus/Semimembranosus)',
    nerve: 'Tibial division of Sciatic nerve (L5–S2) • EXCEPT Short head of Biceps Femoris (Common Fibular nerve)',
    blood: 'Perforating branches of Profunda femoris artery',
    action: 'Extend hip joint and Flex knee joint',
    clinical: 'تمزق العضلات الخلفية (Hamstring Strain) شائع جداً لدى العدائين. تشكل أوتارها الحدود العلوية للحفرة المأبضية (Popliteal Fossa).'
  },
  gastrocnemius: {
    en: 'Gastrocnemius', latin: 'Musculus gastrocnemius', ta2: '2637', ar: 'عضلة الساق السطحية (التوأمية الساقية)',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Lateral & Medial heads from respective Condyles of femur',
    insertion: 'Posterior surface of Calcaneus via Calcaneal (Achilles) tendon',
    nerve: 'Tibial nerve (S1–S2)',
    blood: 'Sural arteries (from Popliteal artery)',
    action: 'Plantarflexes ankle when knee is extended; assists in knee flexion (jumping & sprinting)',
    clinical: 'اختبار تومسون (Thompson Test): عصر عضلة الساق لا يسبب ثني أخمصي للقدم في حالة تمزق وتر أخيل. منعكس الكاحل يختبر S1–S2.'
  },
  soleus: {
    en: 'Soleus', latin: 'Musculus soleus', ta2: '2640', ar: 'العضلة النعلية',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Posterior head & proximal 1/4 of Fibula, Soleal line of Tibia',
    insertion: 'Posterior surface of Calcaneus via Calcaneal (Achilles) tendon',
    nerve: 'Tibial nerve (S1–S2)',
    blood: 'Posterior tibial & Fibular arteries',
    action: 'Plantarflexes ankle independently of knee position; chief postural muscle preventing forward fall',
    clinical: 'تُعرف بـ "القلب الثاني" (Peripheral Heart) لاحتوائها على جيوب وريدية تضخ الدم الوريدي صعوداً نحو القلب؛ ركودها يزيد خطر تجلط الأوردة العميقة (DVT).'
  },
  tibialis_anterior: {
    en: 'Tibialis Anterior', latin: 'Musculus tibialis anterior', ta2: '2628', ar: 'العضلة الظنبوبية الأمامية',
    system: 'muscular', region: 'Lower Limb',
    origin: 'Lateral condyle & Superior half of lateral surface of Tibia + Interosseous membrane',
    insertion: 'Medial & inferior surfaces of Medial Cuneiform and Base of 1st Metatarsal',
    nerve: 'Deep Fibular (Peroneal) nerve (L4–L5)',
    blood: 'Anterior tibial artery',
    action: 'Dorsiflexion of ankle and Inversion of foot; supports medial longitudinal arch',
    clinical: 'شلل العصب الشظوي العميق (أو المشترك عند عنق الشظية) يعطل Tibialis Anterior مسبباً سقوط القدم (Foot Drop). إجهادها المتكرر يسبب Shin Splints.'
  }
};

export const REGION_AR = {
  'Head & Neck': 'الرأس والعنق',
  'Thorax': 'الصدر',
  'Abdomen': 'البطن',
  'Back': 'الظهر',
  'Upper Limb': 'الطرف العلوي',
  'Lower Limb': 'الطرف السفلي'
};

export const REGION_ORDER = [
  'Head & Neck',
  'Thorax',
  'Abdomen',
  'Back',
  'Upper Limb',
  'Lower Limb'
];

export const PRELAB_PRESETS = [
  {
    id: 'thorax', titleAr: 'جدار الصدر', titleEn: 'Thoracic Wall',
    regions: ['Thorax'], yRange: [1.14, 1.50],
    camPos: [0, 1.32, 0.92], camTarget: [0, 1.32, 0.02],
    checklist: ['pectoralis_major', 'pectoralis_minor', 'serratus_anterior', 'sternum', 'rib_cage', 'clavicle']
  },
  {
    id: 'arm', titleAr: 'العضد والمرفق', titleEn: 'Arm & Cubital',
    regions: ['Upper Limb'], yRange: [0.76, 1.48],
    camPos: [-0.42, 1.18, 0.88], camTarget: [-0.22, 1.15, 0],
    checklist: ['deltoid', 'biceps_brachii', 'brachialis', 'triceps_brachii', 'brachioradialis', 'forearm_flexors', 'humerus']
  },
  {
    id: 'back', titleAr: 'الظهر والكتف', titleEn: 'Back & Scapula',
    regions: ['Back', 'Thorax'], yRange: [0.95, 1.56],
    camPos: [0, 1.30, -1.05], camTarget: [0, 1.28, -0.05],
    checklist: ['trapezius', 'latissimus_dorsi', 'infraspinatus', 'erector_spinae', 'scapula', 'thoracic_vertebrae']
  },
  {
    id: 'thigh', titleAr: 'مقدمة الفخذ', titleEn: 'Anterior Thigh',
    regions: ['Lower Limb'], yRange: [0.42, 1.06],
    camPos: [0, 0.74, 1.02], camTarget: [0, 0.73, 0.02],
    checklist: ['sartorius', 'rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'adductors', 'femur', 'patella']
  },
  {
    id: 'gluteal', titleAr: 'الألية وخلف الفخذ', titleEn: 'Gluteal & Hamstrings',
    regions: ['Lower Limb', 'Back'], yRange: [0.42, 1.08],
    camPos: [0, 0.78, -1.05], camTarget: [0, 0.76, -0.03],
    checklist: ['gluteus_maximus', 'gluteus_medius', 'hamstrings', 'pelvis', 'sacrum', 'femur']
  },
  {
    id: 'leg', titleAr: 'الساق والقدم', titleEn: 'Leg & Foot',
    regions: ['Lower Limb'], yRange: [0.0, 0.54],
    camPos: [0.15, 0.28, 0.92], camTarget: [0, 0.26, 0],
    checklist: ['tibialis_anterior', 'gastrocnemius', 'soleus', 'tibia', 'fibula', 'foot_bones']
  },
  {
    id: 'head', titleAr: 'الرأس والعنق', titleEn: 'Head & Neck',
    regions: ['Head & Neck'], yRange: [1.38, 1.85],
    camPos: [0.16, 1.60, 0.68], camTarget: [0, 1.59, 0.02],
    checklist: ['temporalis', 'masseter', 'sternocleidomastoid', 'cranium', 'mandible', 'cervical_vertebrae']
  }
];

export const SUPERFICIAL_REGEX = /(pectoralis major|deltoid|biceps brachii|trapezius|latissimus dorsi|external.*oblique|rectus abdominis|sternocleidomastoid|platysma|gluteus maximus|rectus femoris|sartorius|tensor fasciae|gastrocnemius|brachioradialis|pronator teres|flexor carpi|extensor digitorum|palmaris longus|frontalis|orbicularis|masseter|gracilis|semitendinosus|biceps femoris|tibialis anterior|fibularis longus|peroneus longus|iliotibial|aponeurosis of external)/i;

const ALIAS_MAP = [
  ['pectoralis major', 'pectoralis_major'], ['pectoralis minor', 'pectoralis_minor'],
  ['sternocleidomastoid', 'sternocleidomastoid'], ['deltoid', 'deltoid'],
  ['biceps brachii', 'biceps_brachii'], ['triceps brachii', 'triceps_brachii'],
  ['brachialis', 'brachialis'], ['brachioradialis', 'brachioradialis'],
  ['trapezius', 'trapezius'], ['latissimus dorsi', 'latissimus_dorsi'],
  ['serratus anterior', 'serratus_anterior'], ['rectus abdominis', 'rectus_abdominis'],
  ['external oblique', 'external_oblique'], ['external abdominal oblique', 'external_oblique'],
  ['gluteus maximus', 'gluteus_maximus'], ['gluteus medius', 'gluteus_medius'],
  ['sartorius', 'sartorius'], ['rectus femoris', 'rectus_femoris'],
  ['vastus lateralis', 'vastus_lateralis'], ['vastus medialis', 'vastus_medialis'],
  ['adductor longus', 'adductors'], ['adductor magnus', 'adductors'],
  ['biceps femoris', 'hamstrings'], ['semitendinosus', 'hamstrings'], ['semimembranosus', 'hamstrings'],
  ['gastrocnemius', 'gastrocnemius'], ['soleus', 'soleus'], ['tibialis anterior', 'tibialis_anterior'],
  ['temporalis', 'temporalis'], ['masseter', 'masseter'], ['infraspinatus', 'infraspinatus'],
  ['erector spinae', 'erector_spinae'], ['iliocostalis', 'erector_spinae'], ['longissimus', 'erector_spinae'],
  ['femur', 'femur'], ['tibia', 'tibia'], ['fibula', 'fibula'], ['patella', 'patella'],
  ['humerus', 'humerus'], ['radius', 'radius'], ['ulna', 'ulna'],
  ['clavicle', 'clavicle'], ['clavicula', 'clavicle'], ['scapula', 'scapula'],
  ['sternum', 'sternum'], ['manubrium', 'sternum'], ['mandible', 'mandible'], ['sacrum', 'sacrum'],
  ['hip bone', 'pelvis'], ['ilium', 'pelvis'], ['ischium', 'pelvis'], ['pubis', 'pelvis'],
  ['rib', 'rib_cage'], ['costa', 'rib_cage'], ['cervical vertebra', 'cervical_vertebrae'],
  ['thoracic vertebra', 'thoracic_vertebrae'], ['lumbar vertebra', 'lumbar_vertebrae'],
  ['frontal bone', 'cranium'], ['parietal bone', 'cranium'], ['occipital bone', 'cranium'],
  ['temporal bone', 'cranium'], ['metacarpal', 'hand_bones'], ['metatarsal', 'foot_bones'],
  ['calcaneus', 'foot_bones'], ['talus', 'foot_bones']
];

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function normalizeTerm(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/^(right|left)\s+/i, '')
    .replace(/\s*\((right|left|r|l)\)\s*/gi, '')
    .replace(/[._\-]+(r|l|right|left)$/i, '')
    .replace(/\.\d+$/g, '')
    .replace(/-txt$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseTA2Csv(text, ta2Dict) {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/);
  let loaded = 0;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (!line) continue;
    if (line.startsWith('"') && line.endsWith('"')) line = line.slice(1, -1).replace(/""/g, '"');
    const sep = line.includes(';') ? ';' : ',';
    const cols = line.split(sep).map(c => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 3) continue;

    const [id, en, latin, fr, es, pt, it, fa] = cols;
    if (id.toLowerCase().includes('ta2') || en.toLowerCase() === 'english') continue;

    const entry = { id, en, latin, fr, es, pt, it, fa };
    const enKey = normalizeTerm(en);
    const latKey = normalizeTerm(latin);
    if (enKey) ta2Dict.set(enKey, entry);
    if (latKey) ta2Dict.set(latKey, entry);
    loaded++;
  }
  return loaded;
}

export function lookupTA2(name, ta2Dict) {
  if (!ta2Dict || !ta2Dict.size || !name) return null;
  const key = normalizeTerm(name);
  if (ta2Dict.has(key)) return ta2Dict.get(key);
  if (ta2Dict.has(key + ' muscle')) return ta2Dict.get(key + ' muscle');
  const stripped = key.replace(/\s+muscle$/, '');
  if (ta2Dict.has(stripped)) return ta2Dict.get(stripped);
  if (ta2Dict.has('musculus ' + key)) return ta2Dict.get('musculus ' + key);
  return null;
}

export function matchBuiltinDB(cleanName) {
  const norm = normalizeTerm(cleanName);
  if (!norm) return null;

  for (const [key, db] of Object.entries(ANATOMY_DB)) {
    const dbEn = normalizeTerm(db.en);
    const dbLat = normalizeTerm(db.latin);
    if (norm === dbEn || norm === dbLat || norm === key.replace(/_/g, ' ')) return key;
    if (dbEn.includes(norm) && norm.length >= 6) return key;
    if (norm.includes(dbEn) && dbEn.length >= 6) return key;
  }

  for (const [token, dbKey] of ALIAS_MAP) {
    if (norm.includes(token)) return dbKey;
  }
  return null;
}

export function isWrapperToSkip(mesh) {
  const raw = (mesh.name || '').toLowerCase();
  const mName = (mesh.material && mesh.material.name ? mesh.material.name : '').toLowerCase();
  if (raw.includes('tensor') && raw.includes('fascia')) return false;
  if (/(bursa|synovial|vagina tend|skeletal system|muscular system|-txt$|\.t$|label|camera|picture|skin)/i.test(raw)) return true;
  if (raw.includes('fascia') && !raw.includes('iliotibial')) return true;
  if ((mName.includes('bursa') || mName.includes('fascia')) && !raw.includes('muscle') && !raw.includes('iliotibial')) return true;
  return false;
}

export function classifyTissueType(rawName, matName, system) {
  const combined = `${rawName} ${matName}`.toLowerCase();
  if (/(cartilag|intervertebral disc|menisc|symphysis|labrum|disk)/i.test(combined)) return 'cartilage';
  if (/(ligament|retinaculum|membrane|capsule|annulus)/i.test(combined)) return 'ligament';
  if (/(tendon|aponeuro|linea alba|iliotibial|galea|tendo|epicranial)/i.test(combined)) return 'tendon';
  return system === 'skeletal' ? 'bone' : 'muscle';
}

export function getDotColorForMesh(ud) {
  if (ud.tissueType === 'cartilage' || ud.tissueType === 'ligament') return '#38bdf8';
  if (ud.tissueType === 'tendon') return '#f0ebe3';
  return ud.system === 'muscular' ? '#ef4444' : '#e5dec9';
}

export function detectZAnatomyMeta(mesh, ta2Dict) {
  const rawName = mesh.name || 'Unnamed Structure';
  let side = 'midline';
  if (/[._\-\s](r|right)(\.\d+)?$/i.test(rawName) || /\(r\)/i.test(rawName)) side = 'R';
  else if (/[._\-\s](l|left)(\.\d+)?$/i.test(rawName) || /\(l\)/i.test(rawName)) side = 'L';

  const cleaned = rawName
    .replace(/-txt$/i, '')
    .replace(/\.\d+$/g, '')
    .replace(/[._\-](r|l|right|left)$/i, '')
    .replace(/[_]+/g, ' ')
    .trim();

  const dbKey = matchBuiltinDB(cleaned);
  const db = dbKey ? ANATOMY_DB[dbKey] : null;
  const ta2Entry = lookupTA2(cleaned, ta2Dict);

  let system = db ? db.system : null;
  if (!system) {
    let ancestorNames = rawName.toLowerCase();
    let p = mesh.parent;
    while (p) {
      ancestorNames += ' ' + (p.name || '').toLowerCase();
      p = p.parent;
    }
    const boneKw = /(bone|os |ossa|skelet|vertebra|rib|costa|skull|cranium|femur|tibia|fibula|humerus|radius|ulna|scapula|clavic|sternum|sacrum|pelvis|ilium|ischium|pubis|patella|carpal|tarsal|phalan|mandib|maxilla|zygomat|cartilage|disc|ligament)/i;
    const muscKw = /(muscl|muscul|biceps|triceps|deltoid|pectoral|glute|rectus|oblique|vastus|gastroc|soleus|trapezius|latissimus|serratus|sartorius|tibialis|flexor|extensor|adductor|abductor|tendon|aponeurosis)/i;
    if (boneKw.test(ancestorNames)) system = 'skeletal';
    else if (muscKw.test(ancestorNames)) system = 'muscular';
    else system = 'skeletal';
  }

  const sideEn = side === 'R' ? ' (Right)' : side === 'L' ? ' (Left)' : '';
  const sideAr = side === 'R' ? ' (أيمن)' : side === 'L' ? ' (أيسر)' : '';

  return {
    id: `imp_${mesh.uuid}`,
    rawName,
    dbKey,
    ta2Entry,
    ta2: (ta2Entry && ta2Entry.id) || (db && db.ta2) || '',
    side,
    system,
    region: db ? db.region : 'Thorax',
    en: (ta2Entry ? ta2Entry.en : cleaned) + sideEn,
    latin: (ta2Entry && ta2Entry.latin) || (db && db.latin) || '',
    ar: db ? (db.ar + sideAr) : (system === 'muscular' ? `عضلة${sideAr}` : `عظمة${sideAr}`)
  };
}
