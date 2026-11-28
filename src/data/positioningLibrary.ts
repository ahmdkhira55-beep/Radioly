import { BodyPart, Projection } from '../db/schema';

export const BODY_PARTS: BodyPart[] = [
  {
    id: 'chest',
    name: 'Chest',
    arabicName: 'الصدر',
    summary: 'Thoracic cage, lungs, mediastinum, and heart silhouette.',
    projectionCount: 3,
    sortOrder: 1,
  },
  {
    id: 'abdomen',
    name: 'Abdomen',
    arabicName: 'البطن',
    summary: 'Abdominal viscera, bowel gas patterns, and free air.',
    projectionCount: 2,
    sortOrder: 2,
  },
  {
    id: 'skull',
    name: 'Skull',
    arabicName: 'الجمجمة',
    summary: 'Cranial vault, petrous ridges, and sella turcica.',
    projectionCount: 3,
    sortOrder: 3,
  },
  {
    id: 'spine',
    name: 'Spine',
    arabicName: 'العمود الفقري',
    summary: 'Cervical and lumbar vertebral bodies, pedicles, and spaces.',
    projectionCount: 3,
    sortOrder: 4,
  },
  {
    id: 'upper-extremity',
    name: 'Upper Extremity',
    arabicName: 'الطرف العلوي',
    summary: 'Hand, wrist, forearm, and glenohumeral shoulder alignment.',
    projectionCount: 3,
    sortOrder: 5,
  },
  {
    id: 'lower-extremity',
    name: 'Lower Extremity',
    arabicName: 'الطرف السفلي',
    summary: 'Knee joint space, ankle mortise, and pedal arches.',
    projectionCount: 3,
    sortOrder: 6,
  },
  {
    id: 'pelvis',
    name: 'Pelvis',
    arabicName: 'الحوض',
    summary: 'Pelvic girdle, femoral necks, and hip articulations.',
    projectionCount: 2,
    sortOrder: 7,
  },
];

export const PROJECTIONS: Projection[] = [
  // CHEST
  {
    id: 'chest-pa',
    bodyPartId: 'chest',
    positionName: 'PA Chest (Erect)',
    shortCode: 'PA CXR',
    arabicTitle: 'تصوير الصدر الخلفي الأمامي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-chest-pa',
      projectionId: 'chest-pa',
      sid: '180 cm (72 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'Midsagittal plane at the level of T7 (inferior angle of scapula)',
      imageReceptorSize: '35 × 43 cm (14 × 17 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid or Bucky',
      respirationInstruction: 'Expose on full second deep inspiration',
      collimationNote: 'Collimate to outer thoracic skin margins and include apices and costophrenic angles',
    },
    technique: {
      id: 'tech-chest-pa',
      projectionId: 'chest-pa',
      patientPosition:
        'Patient standing or seated upright facing the vertical grid/IR, weight evenly distributed on both feet, chin elevated resting above the top edge of the IR.',
      partPosition:
        'Midsagittal plane (MSP) centered to the midline of the IR with no rotation. Roll shoulders forward and place dorsum of hands low on hips so scapulae rotate laterally clear of the lung fields.',
      anatomyDemonstrated: [
        'Both lung fields from apices to costophrenic angles',
        'Air-filled trachea and carina',
        'Heart and great vessel silhouette with minimal magnification',
        'Thoracic cage and posterior/anterior ribs',
      ],
      imageEvaluationCriteria: [
        'No rotation: sternal ends of both clavicles are equidistant from the vertebral column.',
        'Adequate inspiration: 10 posterior ribs (or 9–10) visible above the diaphragm.',
        'Scapulae projected laterally outside the peripheral lung fields.',
        'Apices and both costophrenic angles completely included without clipping.',
      ],
      commonPositioningErrors: [
        {
          error: 'Patient Rotation',
          appearance: 'Asymmetric distance between medial clavicular heads and spinous processes.',
          correction: 'Align MSP strictly perpendicular to the IR and verify both shoulders touch the detector evenly.',
        },
        {
          error: 'Scapulae Superimposed on Lung Fields',
          appearance: 'Medial borders of scapulae obscure lateral lung markings.',
          correction: 'Depress shoulders and roll elbows forward with backs of hands on the posterior iliac crests.',
        },
        {
          error: 'Insufficient Inspiration',
          appearance: 'Fewer than 9 posterior ribs above diaphragm; heart appears falsely enlarged.',
          correction: 'Coach patient through a practice breath and expose at the end of the second full inspiration.',
        },
      ],
      clinicalNotes:
        '72-inch (180 cm) SID and PA orientation minimize cardiac magnification by placing the anterior heart closer to the image receptor.',
    },
    educationalImages: [
      {
        id: 'img-chest-pa',
        projectionId: 'chest-pa',
        kind: 'schematic_diagram',
        title: 'PA Chest Beam & Scapular Protraction Geometry',
        caption: 'Erect PA alignment with horizontal CR at T7 and 180 cm SID.',
        beamGeometryPreset: 'chest-pa',
      },
    ],
  },
  {
    id: 'chest-lat',
    bodyPartId: 'chest',
    positionName: 'Left Lateral Chest (Erect)',
    shortCode: 'LAT CXR',
    arabicTitle: 'تصوير الصدر الجانبي الأيسر',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-chest-lat',
      projectionId: 'chest-lat',
      sid: '180 cm (72 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'Midcoronal plane at the level of T7',
      imageReceptorSize: '35 × 43 cm (14 × 17 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid or Bucky',
      respirationInstruction: 'Expose on full second deep inspiration',
      collimationNote: 'Include sternum anteriorly, thoracic spine posteriorly, apices, and posterior costophrenic sulci',
    },
    technique: {
      id: 'tech-chest-lat',
      projectionId: 'chest-lat',
      patientPosition:
        'Patient standing upright with left side positioned directly against the IR to keep the heart close to the detector.',
      partPosition:
        'Midcoronal plane perpendicular to the IR; arms raised overhead holding support bar or crossed above head to avoid humerus superimposition over upper lung fields.',
      anatomyDemonstrated: [
        'Heart, aorta, and retrosternal / retrocardiac clear spaces',
        'Interlobar fissures and superimposed lung fields',
        'Thoracic vertebrae and posterior costophrenic angles',
      ],
      imageEvaluationCriteria: [
        'No rotation: posterior ribs superimposed (separation less than ~1 cm).',
        'Sternum seen in true lateral profile without obliquity.',
        'Arms and soft tissues elevated completely clear of superior lung apices.',
        'Hilum centered and posterior costophrenic angles open.',
      ],
      commonPositioningErrors: [
        {
          error: 'Torso Rotation',
          appearance: 'Posterior ribs separated horizontally by more than 1–1.5 cm.',
          correction: 'Confirm midcoronal plane is strictly perpendicular to the IR and avoid leaning forward.',
        },
        {
          error: 'Arms Lowered Into Field',
          appearance: 'Humeral soft tissue and bone obscure the upper lung lobes.',
          correction: 'Elevate elbows completely above shoulder level and keep chin raised.',
        },
      ],
      clinicalNotes:
        'Left lateral is standard unless evaluating right-sided pathology specifically, because left-side-down reduces geometric distortion of the left ventricle.',
    },
    educationalImages: [
      {
        id: 'img-chest-lat',
        projectionId: 'chest-lat',
        kind: 'schematic_diagram',
        title: 'Left Lateral Chest Alignment',
        caption: 'Left side against vertical IR, arms raised overhead, CR at midcoronal T7.',
        beamGeometryPreset: 'chest-lat',
      },
    ],
  },
  {
    id: 'chest-ap',
    bodyPartId: 'chest',
    positionName: 'AP Supine / Semi-Erect Chest',
    shortCode: 'AP CXR',
    arabicTitle: 'تصوير الصدر الأمامي الخلفي',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-chest-ap',
      projectionId: 'chest-ap',
      sid: '100–180 cm (40–72 in, document actual)',
      centralRayAngle: 'Perpendicular to long axis of sternum (typically 3°–5° caudad on supine patients)',
      centralRayLocation: '8–10 cm (3–4 in) below jugular notch (level of T7)',
      imageReceptorSize: '35 × 43 cm (14 × 17 in)',
      imageReceptorOrientation: 'landscape',
      gridUsage: 'Non-grid or portable grid (ensure zero grid cutoff)',
      respirationInstruction: 'Expose at full inspiration when patient condition permits',
      collimationNote: 'Collimate to thoracic cavity; avoid clipping apices or lateral angles',
    },
    technique: {
      id: 'tech-chest-ap',
      projectionId: 'chest-ap',
      patientPosition:
        'Supine or semi-erect in bed/stretcher when patient cannot stand for a standard PA chest.',
      partPosition:
        'Center IR top border 4–5 cm above relaxed shoulders; ensure torso is flat without lateral tilt and shoulders rolled forward if tolerated.',
      anatomyDemonstrated: [
        'Lung fields, mediastinum, and thoracic lines/tubes (ETT, central lines)',
        'Note: Heart appears magnified relative to PA due to anterior heart position and shorter SID',
      ],
      imageEvaluationCriteria: [
        'Clavicles sit slightly higher/more horizontal than on PA, but apices remain visible.',
        'Medial clavicular ends equidistant from spine indicating minimal rotation.',
        'Full lung breadth and costophrenic angles included.',
      ],
      commonPositioningErrors: [
        {
          error: 'Apical Lordotic Appearance',
          appearance: 'Clavicles project above lung apices and ribs appear horizontal.',
          correction: 'Angle CR slightly caudad (3°–5°) perpendicular to the sternum.',
        },
        {
          error: 'Portable Grid Cutoff',
          appearance: 'Markedly decreased density along one or both lateral edges.',
          correction: 'Ensure CR is centered directly over the grid center and perpendicular to its surface.',
        },
      ],
      clinicalNotes:
        'Always annotate "AP" and actual SID (e.g., 100 cm / 40 in) so radiologists do not misinterpret apparent cardiomegaly.',
    },
    educationalImages: [
      {
        id: 'img-chest-ap',
        projectionId: 'chest-ap',
        kind: 'schematic_diagram',
        title: 'AP Supine Portable Chest Geometry',
        caption: 'CR perpendicular to sternum with IR centered behind T7.',
        beamGeometryPreset: 'chest-ap',
      },
    ],
  },

  // ABDOMEN
  {
    id: 'abdomen-ap-supine',
    bodyPartId: 'abdomen',
    positionName: 'AP Supine Abdomen (KUB)',
    shortCode: 'AP KUB',
    arabicTitle: 'تصوير البطن الأمامي الخلفي (مستلقي)',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-abd-supine',
      projectionId: 'abdomen-ap-supine',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'MSP at the level of the iliac crests',
      imageReceptorSize: '35 × 43 cm (14 × 17 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid / Table Bucky',
      respirationInstruction: 'Expose at the end of expiration',
      collimationNote: 'Include symphysis pubis inferiorly and upper abdomen as far superiorly as possible',
    },
    technique: {
      id: 'tech-abd-supine',
      projectionId: 'abdomen-ap-supine',
      patientPosition:
        'Supine on radiographic table with legs extended and a support cushion beneath knees for lumbar comfort.',
      partPosition:
        'Center MSP to table midline; confirm both ASIS are equidistant from tabletop to prevent pelvic rotation.',
      anatomyDemonstrated: [
        'Kidneys, ureters, and bladder outline (KUB)',
        'Psoas muscle margins and inferior liver border',
        'Bowel gas distribution and lumbar spine',
      ],
      imageEvaluationCriteria: [
        'Symphysis pubis included at the bottom edge of the radiograph.',
        'No rotation: iliac wings symmetric and spinous processes centered.',
        'Proper expiration: diaphragm rests higher, demonstrating abdominal structures sharply without motion.',
      ],
      commonPositioningErrors: [
        {
          error: 'Clipped Symphysis Pubis',
          appearance: 'Inferior pelvis and distal urinary bladder excluded.',
          correction: 'Palpate iliac crest accurately and center IR bottom just below symphysis pubis (or palpate greater trochanter).',
        },
        {
          error: 'Motion Unsharpness',
          appearance: 'Blurred bowel gas margins and indistinct psoas borders.',
          correction: 'Pause 1–2 seconds after full expiration before initiating exposure.',
        },
      ],
      clinicalNotes:
        'Exposing on expiration raises the diaphragm and compresses abdominal contents evenly, improving radiographic contrast.',
    },
    educationalImages: [
      {
        id: 'img-abd-supine',
        projectionId: 'abdomen-ap-supine',
        kind: 'schematic_diagram',
        title: 'AP Supine Abdomen (KUB) Setup',
        caption: 'CR centered to MSP at iliac crest level; 100 cm SID.',
        beamGeometryPreset: 'abdomen-ap',
      },
    ],
  },
  {
    id: 'abdomen-ap-erect',
    bodyPartId: 'abdomen',
    positionName: 'AP Erect Abdomen',
    shortCode: 'ERECT ABD',
    arabicTitle: 'تصوير البطن الأمامي الخلفي (واقف)',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-abd-erect',
      projectionId: 'abdomen-ap-erect',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°, horizontal beam)',
      centralRayLocation: 'MSP ~5 cm (2 in) above the iliac crests to include both hemidiaphragms',
      imageReceptorSize: '35 × 43 cm (14 × 17 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Vertical Grid / Bucky',
      respirationInstruction: 'Expose at the end of expiration',
      collimationNote: 'Must include both domes of the diaphragm superiorly',
    },
    technique: {
      id: 'tech-abd-erect',
      projectionId: 'abdomen-ap-erect',
      patientPosition:
        'Patient standing upright with back against vertical grid/Bucky; patient should remain upright 5–10 minutes prior if evaluating free intraperitoneal air.',
      partPosition:
        'MSP aligned to center of IR with weight distributed evenly on both feet.',
      anatomyDemonstrated: [
        'Air-fluid levels in bowel loops',
        'Subdiaphragmatic free intraperitoneal air (pneumoperitoneum)',
      ],
      imageEvaluationCriteria: [
        'Both hemidiaphragms clearly included at superior margin of image.',
        'Horizontal beam reveals sharp air-fluid interfaces.',
        'No rotation of spine or pelvis.',
      ],
      commonPositioningErrors: [
        {
          error: 'Diaphragm Clipped Superiorly',
          appearance: 'Subdiaphragmatic crescent of free air cannot be evaluated.',
          correction: 'Raise CR and IR center 5 cm above iliac crests so top of IR aligns near T10/axilla.',
        },
      ],
      clinicalNotes:
        'Always mark "ERECT" with an upright marker so air-fluid levels are accurately interpreted.',
    },
    educationalImages: [
      {
        id: 'img-abd-erect',
        projectionId: 'abdomen-ap-erect',
        kind: 'schematic_diagram',
        title: 'Erect Abdomen Diaphragm-Inclusive Geometry',
        caption: 'Horizontal CR 5 cm above iliac crest to capture both hemidiaphragms.',
        beamGeometryPreset: 'chest-ap',
      },
    ],
  },

  // SKULL
  {
    id: 'skull-pa-caldwell',
    bodyPartId: 'skull',
    positionName: 'PA Axial Cranium (Caldwell 15°)',
    shortCode: 'PA SKULL',
    arabicTitle: 'تصوير الجمجمة الخلفي الأمامي (كولدويل)',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-skull-pa',
      projectionId: 'skull-pa-caldwell',
      sid: '100 cm (40 in)',
      centralRayAngle: '15° caudad to OML',
      centralRayLocation: 'Exits at the nasion',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid / Bucky',
      respirationInstruction: 'Suspend respiration during exposure',
      collimationNote: 'Collimate closely to outer cranial margins',
    },
    technique: {
      id: 'tech-skull-pa',
      projectionId: 'skull-pa-caldwell',
      patientPosition:
        'Prone or erect facing the vertical grid device with forehead and nose resting against the surface.',
      partPosition:
        'Align orbitomeatal line (OML) perpendicular to the IR; verify MSP is perpendicular with no tilt or rotation (equal distance from lateral orbital margins to tabletop/IR).',
      anatomyDemonstrated: [
        'Frontal bone and frontal sinuses',
        'Orbital rims, crista galli, and superior orbital fissures',
        'Petrous ridges projected into lower one-third of orbits (at 15° caudad)',
      ],
      imageEvaluationCriteria: [
        'Petrous ridges lie symmetrically in the lower third of the orbits.',
        'Equal distance from lateral orbital margins to lateral cranial cortex (no rotation).',
        'Crista galli centered vertically.',
      ],
      commonPositioningErrors: [
        {
          error: 'Incorrect OML / CR Angle',
          appearance: 'Petrous ridges fill the entire orbits (0° angle) or project below inferior orbital rims (>25°).',
          correction: 'Verify OML is strictly perpendicular to IR and set tube tilt accurately to 15° caudad.',
        },
        {
          error: 'Head Rotation',
          appearance: 'One orbit appears narrower than the contralateral orbit.',
          correction: 'Palpate both external auditory meatuses (EAMs) to confirm equal distance from the IR.',
        },
      ],
      clinicalNotes:
        'Using 0° CR places the petrous ridges directly over the mid-orbits; the 15° caudad Caldwell angle clears the upper two-thirds of the orbits for clear visualization.',
    },
    educationalImages: [
      {
        id: 'img-skull-pa',
        projectionId: 'skull-pa-caldwell',
        kind: 'schematic_diagram',
        title: 'PA Axial Caldwell (15° Caudad) Cranium',
        caption: 'OML perpendicular to IR; CR angled 15° caudad exiting nasion.',
        beamGeometryPreset: 'skull-pa',
      },
    ],
  },
  {
    id: 'skull-lateral',
    bodyPartId: 'skull',
    positionName: 'Lateral Cranium',
    shortCode: 'LAT SKULL',
    arabicTitle: 'تصوير الجمجمة الجانبي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-skull-lat',
      projectionId: 'skull-lateral',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: '5 cm (2 in) superior to the external acoustic meatus (EAM)',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'landscape',
      gridUsage: 'Grid / Bucky',
      respirationInstruction: 'Suspend respiration during exposure',
      collimationNote: 'Collimate to cranial vault including vertex and occipital bone',
    },
    technique: {
      id: 'tech-skull-lat',
      projectionId: 'skull-lateral',
      patientPosition:
        'Semiprone (oblique body) or erect seated with side of interest against the IR.',
      partPosition:
        'MSP parallel to the IR; interpupillary line (IPL) perpendicular to the IR; infraorbitomeatal line (IOML) parallel to transverse axis of IR.',
      anatomyDemonstrated: [
        'Superimposed parietal, frontal, temporal, and occipital bones',
        'Sella turcica in true lateral profile',
        'Anterior and posterior clinoid processes and dorsum sellae',
      ],
      imageEvaluationCriteria: [
        'Superimposed orbital roofs, greater wings of sphenoid, and EAMs.',
        'Sella turcica clearly demonstrated without rotation or tilt.',
        'Entire cranial vertex and occiput included.',
      ],
      commonPositioningErrors: [
        {
          error: 'Lateral Head Tilt',
          appearance: 'Superior-inferior separation of orbital roofs and EAMs.',
          correction: 'Place a radiolucent sponge under the chin or verify the IPL is strictly perpendicular to IR.',
        },
        {
          error: 'Axial Rotation',
          appearance: 'Anterior-posterior doubling of mandibular rami and greater wings of sphenoid.',
          correction: 'Align MSP parallel to the detector plane.',
        },
      ],
      clinicalNotes:
        'Check both IPL (vertical perpendicularity) and MSP (parallelism) separately—tilting affects vertical superimposition while rotation affects AP superimposition.',
    },
    educationalImages: [
      {
        id: 'img-skull-lat',
        projectionId: 'skull-lateral',
        kind: 'schematic_diagram',
        title: 'Lateral Cranium Alignment',
        caption: 'MSP parallel and IPL perpendicular to IR; CR 5 cm above EAM.',
        beamGeometryPreset: 'skull-lat',
      },
    ],
  },
  {
    id: 'skull-towne',
    bodyPartId: 'skull',
    positionName: 'AP Axial Cranium (Towne Method)',
    shortCode: 'TOWNE',
    arabicTitle: 'تصوير الجمجمة المحوري (تاون)',
    difficulty: 'Advanced',
    technicalFactors: {
      id: 'tf-skull-towne',
      projectionId: 'skull-towne',
      sid: '100 cm (40 in)',
      centralRayAngle: '30° caudad to OML (or 37° caudad to IOML)',
      centralRayLocation: 'MSP ~6 cm (2.5 in) above glabella, passing through level of EAMs',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid / Bucky',
      respirationInstruction: 'Suspend respiration',
      collimationNote: 'Collimate to cranial vault and foramen magnum region',
    },
    technique: {
      id: 'tech-skull-towne',
      projectionId: 'skull-towne',
      patientPosition:
        'Supine or erect with posterior skull resting firmly against the IR.',
      partPosition:
        'Tuck chin until OML is perpendicular to IR (use IOML with 37° caudad if patient cannot flex neck); MSP strictly centered and perpendicular.',
      anatomyDemonstrated: [
        'Occipital bone and foramen magnum',
        'Dorsum sellae and posterior clinoid processes projected within foramen magnum',
        'Symmetric petrous pyramids',
      ],
      imageEvaluationCriteria: [
        'Dorsum sellae projected clearly inside the shadow of the foramen magnum.',
        'Petrous ridges symmetric on both sides.',
        'Occipital bone and vertex fully included.',
      ],
      commonPositioningErrors: [
        {
          error: 'Insufficient Caudal Angle',
          appearance: 'Dorsum sellae projects above the foramen magnum.',
          correction: 'Verify chin depression (OML perpendicular) or increase angle to 37° when referencing IOML.',
        },
      ],
      clinicalNotes:
        'Remember the 7° difference between OML and IOML: 30° caudad to OML equals 37° caudad to IOML.',
    },
    educationalImages: [
      {
        id: 'img-skull-towne',
        projectionId: 'skull-towne',
        kind: 'schematic_diagram',
        title: 'AP Axial Towne (30° Caudad to OML)',
        caption: 'Chin tucked for OML perpendicular; 30° caudad CR projects dorsum sellae into foramen magnum.',
        beamGeometryPreset: 'skull-towne',
      },
    ],
  },

  // SPINE
  {
    id: 'spine-cervical-lat',
    bodyPartId: 'spine',
    positionName: 'Lateral Cervical Spine (Erect)',
    shortCode: 'LAT C-SPINE',
    arabicTitle: 'تصوير الفقرات العنقية الجانبي',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-cspine-lat',
      projectionId: 'spine-cervical-lat',
      sid: '150–180 cm (60–72 in)',
      centralRayAngle: 'Perpendicular (0°, horizontal)',
      centralRayLocation: 'Level of C4 (upper border of thyroid cartilage)',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Vertical Grid or Air-Gap technique',
      respirationInstruction: 'Expose at full expiration to depress shoulders maximally',
      collimationNote: 'Collimate tightly to cervical soft tissues; must demonstrate C1 through C7–T1 junction',
    },
    technique: {
      id: 'tech-cspine-lat',
      projectionId: 'spine-cervical-lat',
      patientPosition:
        'Erect lateral (sitting or standing) with shoulder touching vertical IR; never move trauma patients before clearance.',
      partPosition:
        'Midcoronal plane centered to IR; relax and depress shoulders equally (may hold small equal weights if non-trauma) and elevate chin slightly so mandibular rami do not overlap C1–C2.',
      anatomyDemonstrated: [
        'Cervical vertebral bodies C1 through C7 and C7–T1 interspace',
        'Zygapophyseal joints, spinous processes, and intervertebral disc spaces',
        'Prevertebral soft tissue contour',
      ],
      imageEvaluationCriteria: [
        'All seven cervical vertebrae AND the C7–T1 junction clearly visible.',
        'Superimposed right and left articular pillars and mandibular rami (minimal rotation).',
        'Open intervertebral disc spaces.',
      ],
      commonPositioningErrors: [
        {
          error: 'Shoulders Obscuring C7',
          appearance: 'Humeral heads and clavicles project over C7–T1.',
          correction: 'Depress shoulders on full expiration; if still obscured, perform a Swimmer’s lateral for C7–T1.',
        },
        {
          error: 'Chin Too Low',
          appearance: 'Mandibular angles superimpose C1–C2.',
          correction: 'Elevate chin slightly until acanthiomeatal line is nearly horizontal.',
        },
      ],
      clinicalNotes:
        '150–180 cm SID compensates for the increased object-to-image receptor distance (OID) created by shoulder width.',
    },
    educationalImages: [
      {
        id: 'img-cspine-lat',
        projectionId: 'spine-cervical-lat',
        kind: 'schematic_diagram',
        title: 'Lateral Cervical Spine (Long SID)',
        caption: '150–180 cm SID, horizontal CR at C4, shoulders depressed on expiration.',
        beamGeometryPreset: 'spine-cervical-lat',
      },
    ],
  },
  {
    id: 'spine-lumbar-ap',
    bodyPartId: 'spine',
    positionName: 'AP Lumbar Spine',
    shortCode: 'AP L-SPINE',
    arabicTitle: 'تصوير الفقرات القطنية الأمامي الخلفي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-lspine-ap',
      projectionId: 'spine-lumbar-ap',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'MSP at level of iliac crests (L4–L5) for 35×43 cm IR; 4 cm above crest for 30×35 cm IR',
      imageReceptorSize: '35 × 43 cm (14 × 17 in) or 30 × 35 cm',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid / Table Bucky',
      respirationInstruction: 'Expose at the end of expiration',
      collimationNote: 'Collimate laterally to psoas margins/SI joints to reduce scatter',
    },
    technique: {
      id: 'tech-lspine-ap',
      projectionId: 'spine-lumbar-ap',
      patientPosition:
        'Supine with hips and knees flexed over a bolster to flatten the natural lumbar lordotic curve against the tabletop.',
      partPosition:
        'Center MSP to table midline; verify ASIS are equidistant from tabletop to prevent spinal rotation.',
      anatomyDemonstrated: [
        'Lumbar vertebral bodies L1–L5 and intervertebral disc spaces',
        'Transverse processes, spinous processes, pedicles, and SI joints',
        'Sacrum (when 35 × 43 cm IR is used)',
      ],
      imageEvaluationCriteria: [
        'Spinous processes aligned to vertebral body midlines.',
        'Symmetric pedicles and sacroiliac joints.',
        'Open intervertebral disc spaces due to flexed knees reducing lordosis.',
      ],
      commonPositioningErrors: [
        {
          error: 'Legs Left Fully Extended',
          appearance: 'Increased lumbar lordosis narrows and distorts L4–L5 / L5–S1 disc spaces.',
          correction: 'Flex knees and hips with feet flat or supported on a radiolucent bolster.',
        },
        {
          error: 'Poor Lateral Collimation',
          appearance: 'Reduced radiographic contrast from abdominal scatter.',
          correction: 'Collimate tightly to just lateral to the transverse processes and SI joints.',
        },
      ],
      clinicalNotes:
        'Flexing the knees is the single most effective positioning step to align lumbar intervertebral disc spaces parallel to the divergent X-ray beam.',
    },
    educationalImages: [
      {
        id: 'img-lspine-ap',
        projectionId: 'spine-lumbar-ap',
        kind: 'schematic_diagram',
        title: 'AP Lumbar Spine with Knee Flexion',
        caption: 'Knees flexed to flatten lumbar lordosis; perpendicular CR at iliac crest.',
        beamGeometryPreset: 'spine-lumbar-ap',
      },
    ],
  },
  {
    id: 'spine-lumbar-lat',
    bodyPartId: 'spine',
    positionName: 'Lateral Lumbar Spine',
    shortCode: 'LAT L-SPINE',
    arabicTitle: 'تصوير الفقرات القطنية الجانبي',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-lspine-lat',
      projectionId: 'spine-lumbar-lat',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular if spine is parallel to table; 5°–8° caudad if waist sags in wider-hipped patients',
      centralRayLocation: 'Level of iliac crest (L4–L5) at midcoronal/posterior third plane',
      imageReceptorSize: '35 × 43 cm (14 × 17 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid / Table Bucky (use lead blocker behind patient)',
      respirationInstruction: 'Expose at the end of expiration',
      collimationNote: 'Collimate tightly to vertebral bodies and spinous processes; place lead strip posterior to patient to absorb scatter',
    },
    technique: {
      id: 'tech-lspine-lat',
      projectionId: 'spine-lumbar-lat',
      patientPosition:
        'True lateral recumbent (usually left side down) with knees flexed and pillow between knees.',
      partPosition:
        'Place radiolucent support under the waist above the iliac crest so the vertebral column stays horizontal and parallel to the tabletop.',
      anatomyDemonstrated: [
        'Lumbar vertebral bodies L1–L5 in lateral profile',
        'Intervertebral foramina and disc spaces',
        'Spinous processes and L5–S1 junction',
      ],
      imageEvaluationCriteria: [
        'Intervertebral disc spaces open and posterior vertebral margins superimposed.',
        'Intervertebral foramina L1–L4 clearly demonstrated.',
        'Crest of ilium nearly superimposed.',
      ],
      commonPositioningErrors: [
        {
          error: 'Lateral Sagging of Lumbar Spine',
          appearance: 'Closed or wedged intervertebral disc spaces and double posterior body margins.',
          correction: 'Insert a firm waist sponge until the spinous process line is horizontal, or angle CR 5°–8° caudad.',
        },
      ],
      clinicalNotes:
        'Placing a lead rubber sheet on the tabletop directly behind the lumbar spine significantly improves image contrast by absorbing table backscatter.',
    },
    educationalImages: [
      {
        id: 'img-lspine-lat',
        projectionId: 'spine-lumbar-lat',
        kind: 'schematic_diagram',
        title: 'Lateral Lumbar Spine Alignment',
        caption: 'Waist supported horizontal; CR perpendicular at iliac crest level.',
        beamGeometryPreset: 'spine-lumbar-lat',
      },
    ],
  },

  // UPPER EXTREMITY
  {
    id: 'upper-hand-pa',
    bodyPartId: 'upper-extremity',
    positionName: 'PA Hand',
    shortCode: 'PA HAND',
    arabicTitle: 'تصوير اليد الخلفي الأمامي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-hand-pa',
      projectionId: 'upper-hand-pa',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: '3rd metacarpophalangeal (MCP) joint',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Non-grid (tabletop)',
      respirationInstruction: 'None required (extremity)',
      collimationNote: 'Include fingertips through distal radius and ulna (2.5 cm proximal to wrist)',
    },
    technique: {
      id: 'tech-hand-pa',
      projectionId: 'upper-hand-pa',
      patientPosition:
        'Seated beside the radiographic table with elbow flexed 90° and forearm resting flat on table surface.',
      partPosition:
        'Pronate hand flat onto IR; spread fingers slightly without straining so soft tissues do not overlap; align long axis of hand/wrist with IR.',
      anatomyDemonstrated: [
        'Phalanges, metacarpals, and carpals',
        'Distal radius and ulna',
        'Interphalangeal and metacarpophalangeal joint spaces',
      ],
      imageEvaluationCriteria: [
        'No rotation: symmetric concavities on shafts of metacarpals and phalanges.',
        'Soft tissues of adjacent fingers separated without overlap.',
        'Open MCP and IP joint spaces; distal radius/ulna included.',
      ],
      commonPositioningErrors: [
        {
          error: 'Hand Arched (Cupped Palm)',
          appearance: 'Foreshortened phalanges and closed MCP/IP joints.',
          correction: 'Relax palm completely flat against the IR surface.',
        },
      ],
      clinicalNotes:
        'Always seat the patient at the end of the table and apply gonadal shielding, keeping the head away from the primary beam.',
    },
    educationalImages: [
      {
        id: 'img-hand-pa',
        projectionId: 'upper-hand-pa',
        kind: 'schematic_diagram',
        title: 'PA Hand Tabletop Setup',
        caption: 'Hand pronated flat on non-grid IR; CR perpendicular to 3rd MCP joint.',
        beamGeometryPreset: 'upper-hand-pa',
      },
    ],
  },
  {
    id: 'upper-wrist-pa',
    bodyPartId: 'upper-extremity',
    positionName: 'PA Wrist',
    shortCode: 'PA WRIST',
    arabicTitle: 'تصوير الرسغ الخلفي الأمامي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-wrist-pa',
      projectionId: 'upper-wrist-pa',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'Midcarpal area',
      imageReceptorSize: '18 × 24 cm (8 × 10 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Non-grid (tabletop)',
      respirationInstruction: 'None required',
      collimationNote: 'Include distal radius/ulna through mid-metacarpals',
    },
    technique: {
      id: 'tech-wrist-pa',
      projectionId: 'upper-wrist-pa',
      patientPosition:
        'Seated at end of table with shoulder, elbow, and wrist in the same horizontal plane.',
      partPosition:
        'Pronate hand onto IR and slightly arch hand/cup fingers gently so the anterior wrist drops flush onto the detector surface.',
      anatomyDemonstrated: [
        'Carpal bones (scaphoid, lunate, triquetrum, pisiform, trapezium, trapezoid, capitate, hamate)',
        'Distal radius and ulna and proximal metacarpals',
      ],
      imageEvaluationCriteria: [
        'True PA: no rotation of distal radius and ulna; distal radioulnar articulation shows minimal overlap.',
        'Carpal interspaces clearly delineated.',
      ],
      commonPositioningErrors: [
        {
          error: 'Fingers Left Extended Flat Without Slight Flexion',
          appearance: 'Wrist rises off IR creating slight OID and closed radiocarpal joint.',
          correction: 'Gently flex fingers into a relaxed arch so the anterior carpal region contacts the IR directly.',
        },
      ],
      clinicalNotes:
        'Gentle finger flexion reduces OID at the wrist and opens the radiocarpal joint space.',
    },
    educationalImages: [
      {
        id: 'img-wrist-pa',
        projectionId: 'upper-wrist-pa',
        kind: 'schematic_diagram',
        title: 'PA Wrist Midcarpal Centering',
        caption: 'Fingers gently arched to bring carpals flush with IR; CR at midcarpal region.',
        beamGeometryPreset: 'upper-wrist-pa',
      },
    ],
  },
  {
    id: 'upper-shoulder-ap',
    bodyPartId: 'upper-extremity',
    positionName: 'AP Shoulder (External Rotation)',
    shortCode: 'AP SHLDR EXT',
    arabicTitle: 'تصوير الكتف الأمامي الخلفي (دوران خارجي)',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-shoulder-ap',
      projectionId: 'upper-shoulder-ap',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: '2.5 cm (1 in) inferior to the coracoid process',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'landscape',
      gridUsage: 'Grid / Bucky',
      respirationInstruction: 'Suspend respiration during exposure',
      collimationNote: 'Include lateral proximal humerus, clavicle, AC joint, and superior scapula',
    },
    technique: {
      id: 'tech-shoulder-ap',
      projectionId: 'upper-shoulder-ap',
      patientPosition:
        'Erect or supine with posterior shoulder centered to grid/Bucky; avoid rotating torso unless specifically performing Grashey method.',
      partPosition:
        'Abduct arm slightly and supinate hand (external rotation) until epicondyles of distal humerus are parallel to the IR.',
      anatomyDemonstrated: [
        'Proximal humerus in true AP anatomic position',
        'Greater tubercle projected in lateral profile',
        'Glenohumeral joint, clavicle, and acromioclavicular joint',
      ],
      imageEvaluationCriteria: [
        'Greater tubercle clearly profiled laterally on proximal humerus.',
        'Lesser tubercle superimposed over humeral head.',
        'Humeral head slightly overlaps glenoid cavity.',
      ],
      commonPositioningErrors: [
        {
          error: 'Incomplete External Rotation',
          appearance: 'Greater tubercle remains superimposed over humeral head.',
          correction: 'Palpate humeral epicondyles at the elbow and rotate arm outward until epicondyles are parallel to IR (never force in acute trauma!).',
        },
      ],
      clinicalNotes:
        'If fracture or dislocation is suspected, NEVER rotate the arm—obtain a neutral AP and a scapular Y lateral instead.',
    },
    educationalImages: [
      {
        id: 'img-shoulder-ap',
        projectionId: 'upper-shoulder-ap',
        kind: 'schematic_diagram',
        title: 'AP Shoulder External Rotation',
        caption: 'Epicondyles parallel to IR; CR 2.5 cm inferior to coracoid process.',
        beamGeometryPreset: 'upper-shoulder-ap',
      },
    ],
  },

  // LOWER EXTREMITY
  {
    id: 'lower-knee-ap',
    bodyPartId: 'lower-extremity',
    positionName: 'AP Knee',
    shortCode: 'AP KNEE',
    arabicTitle: 'تصوير الركبة الأمامي الخلفي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-knee-ap',
      projectionId: 'lower-knee-ap',
      sid: '100 cm (40 in)',
      centralRayAngle: '0° (or 3°–5° cephalad/caudad based on ASIS-to-tabletop measurement)',
      centralRayLocation: '1.25 cm (0.5 in) inferior to the patellar apex',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Grid / Bucky (or tabletop for small patients)',
      respirationInstruction: 'None required',
      collimationNote: 'Include distal femur, knee joint, and proximal tibia/fibula',
    },
    technique: {
      id: 'tech-knee-ap',
      projectionId: 'lower-knee-ap',
      patientPosition:
        'Supine on radiographic table with leg fully extended and pelvis not rotated.',
      partPosition:
        'Rotate leg slightly inward (3°–5°) until the interepicondylar line is parallel to the IR plane (true AP).',
      anatomyDemonstrated: [
        'Distal femur, patella, proximal tibia, and fibula',
        'Femorotibial joint space open',
      ],
      imageEvaluationCriteria: [
        'Femorotibial joint space symmetric and open.',
        'Patella centered between femoral condyles.',
        'Slight overlap of fibular head with lateral tibial condyle (~0.5 cm).',
      ],
      commonPositioningErrors: [
        {
          error: 'External Foot Rotation Left Uncorrected',
          appearance: 'Patella shifts laterally and fibular head overlaps excessively with tibia.',
          correction: 'Internally rotate the entire leg 3°–5° until femoral epicondyles are parallel to the IR.',
        },
        {
          error: 'Closed Joint Space from Pelvic Thickness',
          appearance: 'Tibial plateau slopes and obscures femorotibial joint.',
          correction: 'Angle CR 3°–5° caudad for thin patients (<19 cm ASIS-tabletop) or 3°–5° cephalad for larger patients (>24 cm).',
        },
      ],
      clinicalNotes:
        'Weight-bearing bilateral AP knees are preferred when evaluating osteoarthritis narrowing.',
    },
    educationalImages: [
      {
        id: 'img-knee-ap',
        projectionId: 'lower-knee-ap',
        kind: 'schematic_diagram',
        title: 'AP Knee Epicondylar Alignment',
        caption: 'Epicondyles parallel to IR; CR 1.25 cm below patellar apex.',
        beamGeometryPreset: 'lower-knee-ap',
      },
    ],
  },
  {
    id: 'lower-ankle-mortise',
    bodyPartId: 'lower-extremity',
    positionName: 'AP Mortise Ankle (15°–20° Internal Rotation)',
    shortCode: 'MORTISE ANKLE',
    arabicTitle: 'تصوير الكاحل مع دوران داخلي (مورتيس)',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-ankle-mortise',
      projectionId: 'lower-ankle-mortise',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'Midway between the malleoli',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Non-grid (tabletop)',
      respirationInstruction: 'None required',
      collimationNote: 'Include distal third of tibia/fibula and proximal metatarsal bases',
    },
    technique: {
      id: 'tech-ankle-mortise',
      projectionId: 'lower-ankle-mortise',
      patientPosition:
        'Supine or seated on table with leg extended and support under knee.',
      partPosition:
        'Dorsiflex foot slightly (plantar surface vertical) and internally rotate the entire leg and foot 15°–20° until the intermalleolar line is parallel to the IR.',
      anatomyDemonstrated: [
        'Entire ankle mortise (tibiotalar joint space)',
        'Distal fibula, lateral malleolus, medial malleolus, and talar dome',
      ],
      imageEvaluationCriteria: [
        'Equal clear joint space visible on medial, superior, and lateral aspects of the talus.',
        'Distal tibiofibular joint open without overlap of lateral malleolus on talus.',
        'No talar tilt.',
      ],
      commonPositioningErrors: [
        {
          error: 'Insufficient Internal Rotation',
          appearance: 'Lateral malleolus overlaps lateral talar border, closing lateral mortise.',
          correction: 'Rotate leg (not just foot) internally 15°–20° until medial and lateral malleoli are equidistant from tabletop.',
        },
      ],
      clinicalNotes:
        'Remember: for a true AP ankle, only 3°–5° internal rotation is used (vertical plantar surface); for the Mortise view, 15°–20° puts the intermalleolar plane parallel to the IR.',
    },
    educationalImages: [
      {
        id: 'img-ankle-mortise',
        projectionId: 'lower-ankle-mortise',
        kind: 'schematic_diagram',
        title: 'AP Mortise Ankle (15°–20° Internal Rotation)',
        caption: 'Intermalleolar line parallel to IR; CR midway between malleoli.',
        beamGeometryPreset: 'lower-ankle-mortise',
      },
    ],
  },
  {
    id: 'lower-foot-ap',
    bodyPartId: 'lower-extremity',
    positionName: 'AP (Dorsoplantar) Foot',
    shortCode: 'AP FOOT',
    arabicTitle: 'تصوير القدم الأمامي الخلفي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-foot-ap',
      projectionId: 'lower-foot-ap',
      sid: '100 cm (40 in)',
      centralRayAngle: '10° posteriorly (toward heel), perpendicular to metatarsals',
      centralRayLocation: 'Base of the 3rd metatarsal',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'portrait',
      gridUsage: 'Non-grid (tabletop)',
      respirationInstruction: 'None required',
      collimationNote: 'Include all phalanges through tarsals/calcaneus',
    },
    technique: {
      id: 'tech-foot-ap',
      projectionId: 'lower-foot-ap',
      patientPosition:
        'Supine or seated with knee flexed and plantar surface of the affected foot resting flat on the IR.',
      partPosition:
        'Align long axis of foot parallel to IR; verify leg is vertical without medial or lateral lean.',
      anatomyDemonstrated: [
        'Phalanges, metatarsals, cuneiforms, cuboid, and navicular',
        'Tarsometatarsal (TMT) and metatarsophalangeal (MTP) joint spaces',
      ],
      imageEvaluationCriteria: [
        'Open tarsometatarsal and intertarsal joint spaces due to 10° posterior CR angulation.',
        'Equal spacing between 2nd–5th metatarsal shafts.',
        'No medial or lateral obliquity.',
      ],
      commonPositioningErrors: [
        {
          error: 'Perpendicular (0°) CR Instead of 10° Posterior',
          appearance: 'Foreshortened metatarsals and closed tarsometatarsal joints.',
          correction: 'Angle CR 10° posteriorly toward the calcaneus so beam is perpendicular to the dorsal slope of the metatarsals.',
        },
      ],
      clinicalNotes:
        'If using a 15° angled wedge under the IR or if the foot is naturally flat-arched, adjust CR angle accordingly so the beam stays perpendicular to the metatarsal plane.',
    },
    educationalImages: [
      {
        id: 'img-foot-ap',
        projectionId: 'lower-foot-ap',
        kind: 'schematic_diagram',
        title: 'AP Foot (10° Posterior CR)',
        caption: 'Plantar surface flat on IR; CR angled 10° posteriorly to base of 3rd metatarsal.',
        beamGeometryPreset: 'lower-foot-ap',
      },
    ],
  },

  // PELVIS
  {
    id: 'pelvis-ap',
    bodyPartId: 'pelvis',
    positionName: 'AP Pelvis (Bilateral)',
    shortCode: 'AP PELVIS',
    arabicTitle: 'تصوير الحوض الأمامي الخلفي',
    difficulty: 'Foundational',
    technicalFactors: {
      id: 'tf-pelvis-ap',
      projectionId: 'pelvis-ap',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'MSP midway between ASIS and superior border of symphysis pubis (~5 cm inferior to ASIS)',
      imageReceptorSize: '35 × 43 cm (14 × 17 in)',
      imageReceptorOrientation: 'landscape',
      gridUsage: 'Grid / Table Bucky',
      respirationInstruction: 'Suspend respiration on expiration',
      collimationNote: 'Include entire iliac crests superiorly and proximal femora below lesser trochanters',
    },
    technique: {
      id: 'tech-pelvis-ap',
      projectionId: 'pelvis-ap',
      patientPosition:
        'Supine with arms crossed over chest or resting comfortably at sides, clear of pelvis.',
      partPosition:
        'Center MSP to table midline; confirm ASIS are equidistant from tabletop; internally rotate both lower limbs 15°–20° (unless hip fracture/dislocation is suspected) to place femoral necks parallel to IR.',
      anatomyDemonstrated: [
        'Pelvic girdle (ilium, ischium, pubis), sacrum, and coccyx',
        'Both hip joints, femoral heads, femoral necks, and greater trochanters',
      ],
      imageEvaluationCriteria: [
        'No pelvic rotation: symmetric iliac wings, obturator foramina, and ischial spines.',
        'Femoral necks seen in full profile without foreshortening; lesser trochanters minimal or barely visible.',
        'L5 through proximal femoral shafts included.',
      ],
      commonPositioningErrors: [
        {
          error: 'Feet Left Externally Rotated',
          appearance: 'Foreshortened femoral necks and prominent lesser trochanters medially.',
          correction: 'Internally rotate both entire legs 15°–20° (do NOT rotate if acute hip fracture is suspected!).',
        },
        {
          error: 'Iliac Crests Clipped Superiorly',
          appearance: 'Top of iliac wings cut off.',
          correction: 'Confirm top of 35 × 43 cm IR sits 2.5–4 cm superior to iliac crests.',
        },
      ],
      clinicalNotes:
        'Critical trauma rule: Never internally rotate a limb if femoral neck fracture or hip dislocation is suspected.',
    },
    educationalImages: [
      {
        id: 'img-pelvis-ap',
        projectionId: 'pelvis-ap',
        kind: 'schematic_diagram',
        title: 'AP Pelvis with 15°–20° Internal Limb Rotation',
        caption: 'MSP centered; legs internally rotated 15°–20°; CR midway between ASIS and symphysis.',
        beamGeometryPreset: 'pelvis-ap',
      },
    ],
  },
  {
    id: 'pelvis-hip-frog',
    bodyPartId: 'pelvis',
    positionName: 'Unilateral Frog-Leg Lateral Hip (Modified Cleaves)',
    shortCode: 'FROG-LEG HIP',
    arabicTitle: 'تصوير مفصل الورك الجانبي (وضعية الضفدع)',
    difficulty: 'Intermediate',
    technicalFactors: {
      id: 'tf-hip-frog',
      projectionId: 'pelvis-hip-frog',
      sid: '100 cm (40 in)',
      centralRayAngle: 'Perpendicular (0°)',
      centralRayLocation: 'Femoral neck (~2.5 cm / 1 in distal to midpoint between ASIS and symphysis pubis)',
      imageReceptorSize: '24 × 30 cm (10 × 12 in)',
      imageReceptorOrientation: 'landscape',
      gridUsage: 'Grid / Table Bucky',
      respirationInstruction: 'Suspend respiration',
      collimationNote: 'Collimate to acetabulum, femoral head, femoral neck, and proximal shaft',
    },
    technique: {
      id: 'tech-hip-frog',
      projectionId: 'pelvis-hip-frog',
      patientPosition:
        'Supine on radiographic table (contralateral hip flat; non-trauma patients only).',
      partPosition:
        'Flex knee and hip on affected side and abduct thigh ~45° from vertical, resting sole of foot against medial aspect of opposite knee.',
      anatomyDemonstrated: [
        'Lateral view of femoral head, femoral neck, and trochanteric region',
        'Acetabulum and hip joint articulation',
      ],
      imageEvaluationCriteria: [
        'Femoral head and neck well demonstrated in profile without major foreshortening.',
        'Lesser trochanter visible along posterior/medial border.',
        'Entire acetabulum and proximal femur included.',
      ],
      commonPositioningErrors: [
        {
          error: 'Insufficient Thigh Abduction (<40°)',
          appearance: 'Femoral neck remains foreshortened and closer to AP appearance.',
          correction: 'Abduct femur ~45° from vertical while keeping pelvis level without rolling toward affected side.',
        },
      ],
      clinicalNotes:
        'Contraindicated in acute hip trauma or suspected femoral neck fracture—use a cross-table axiolateral (Danelius-Miller) instead.',
    },
    educationalImages: [
      {
        id: 'img-hip-frog',
        projectionId: 'pelvis-hip-frog',
        kind: 'schematic_diagram',
        title: 'Unilateral Frog-Leg Lateral Hip Setup',
        caption: 'Affected hip flexed and abducted ~45°; CR perpendicular to femoral neck.',
        beamGeometryPreset: 'hip-frog',
      },
    ],
  },
];

export function getProjectionsByBodyPart(bodyPartId: string): Projection[] {
  return PROJECTIONS.filter((p) => p.bodyPartId === bodyPartId);
}

export function getProjectionById(projectionId: string): Projection | undefined {
  return PROJECTIONS.find((p) => p.id === projectionId);
}
