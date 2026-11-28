export type AppLanguage = 'en' | 'ar';

export interface Translations {
  common: {
    radioguide: string;
    tagline: string;
    hello: string;
    goodMorning: string;
    goodAfternoon: string;
    goodEvening: string;
    backToHome: string;
    backToList: string;
    selectLanguage: string;
    english: string;
    arabic: string;
    profileSettings: string;
  };
  nav: {
    home: string;
    analysis: string;
    history: string;
    explorer: string;
    chat: string;
    saved: string;
    profile: string;
  };
  home: {
    aiPowered: string;
    heroTitle: string;
    heroSubtitle: string;
    analyzeCta: string;
    exploreTools: string;
    tool1Title: string;
    tool1Desc: string;
    tool2Title: string;
    tool2Desc: string;
    tool3Title: string;
    tool3Desc: string;
  };
  analysis: {
    title: string;
    subtitle: string;
    newImage: string;
    uploadTitle: string;
    uploadSubtitle: string;
    selectImageBtn: string;
    setupTitle: string;
    setupDesc: string;
    xrayTitle: string;
    xrayDesc: string;
    imageTypeLabel: string;
    modeAutomatic: string;
    modeSetup: string;
    modeRadiograph: string;
    analyzeBtn: string;
    reanalyzeBtn: string;
    analyzingBtn: string;
    readyTitle: string;
    readyDesc: string;
    loadingTitle: string;
    loadingDesc: string;
    errorTitle: string;
    saveBtn: string;
    savedBtn: string;
    askAiBtn: string;
    detectedSetup: string;
    detectedRadiograph: string;
    detectedUncertain: string;
    secProjection: string;
    secPatientPos: string;
    secPartPos: string;
    secCentralRay: string;
    secImageReceptor: string;
    secSid: string;
    secEvaluation: string;
    secErrors: string;
    secExplanation: string;
    statusAdequate: string;
    statusIssue: string;
    statusCannotVerify: string;
    noErrors: string;
    impactLabel: string;
    correctionLabel: string;
    languageMismatchHint: string;
    reanalyzeInLangBtn: string;
    genericError: string;
    serverError: string;
    invalidResponse: string;
    incompleteResponse: string;
    fileReadError: string;
    xrayAnalysisTitle: string;
    sidebarTagline: string;
    projectionIdentified: string;
    factorPatient: string;
    factorPart: string;
    factorCr: string;
    factorSid: string;
    factorRespiration: string;
    respirationUnavailable: string;
    imageQualityTitle: string;
    qualityGood: string;
    qualityNeedsReview: string;
    qualityLimited: string;
    qualityUncertain: string;
    recommendedCorrections: string;
    keyTakeawaysTitle: string;
    learnMore: string;
    showLess: string;
    saveAnalysisBtn: string;
    savedAnalysisBtn: string;
    analyzeAnotherBtn: string;
    tabKeyStructures: string;
    tabAnatomy: string;
    tabImageEvaluation: string;
    noStructuresYet: string;
    clickFactorHint: string;
    exportPdfBtn: string;
    exportingPdfBtn: string;
    pdfError: string;
    savingBtn: string;
    duplicateSavedNotice: string;
    storageErrorTitle: string;
  };
  annotations: {
    markersCount: (count: number) => string;
    originalPreserved: string;
    hide: string;
    show: string;
    confidenceLabel: string;
    confidenceHigh: string;
    confidenceModerate: string;
    confidenceApproximate: string;
    zoomIn: string;
    zoomOut: string;
    resetZoom: string;
    fullscreen: string;
    exitFullscreen: string;
    selectMarkerHint: string;
  };
  epistemic: {
    visually_observed: string;
    standard_textbook: string;
    ai_estimate: string;
    cannot_determine: string;
  };
  explorer: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    noMatchesTitle: string;
    noMatchesDesc: string;
    crShort: string;
    askAiTutor: string;
    askAiShort: string;
    altTitleLabel: string;
    clinicalNoteLabel: string;
    groupPositioning: string;
    groupTechnical: string;
    groupAnatomy: string;
    groupCriteria: string;
    groupErrors: string;
    patientPosition: string;
    partPosition: string;
    centralRay: string;
    sid: string;
    irPlacement: string;
    respirationCollimation: string;
    radiographicSign: string;
    correction: string;
    schematicHeader: string;
    tubeLabel: string;
    partLabel: string;
    difficulty: {
      Foundational: string;
      Intermediate: string;
      Advanced: string;
    };
  };
  chat: {
    title: string;
    subtitle: string;
    brandName: string;
    newChat: string;
    contextPrefix: string;
    contextDesc: string;
    guidePrefix: string;
    guideDesc: string;
    emptyTitle: string;
    emptyDesc: string;
    suggestions: Array<{
      id: 'explain' | 'concept' | 'quiz' | 'anything';
      title: string;
      desc: string;
      prompt: string;
    }>;
    thinking: string;
    imageAttached: string;
    placeholder: string;
    attachAria: string;
    sendAria: string;
    defaultImagePrompt: string;
    genericError: string;
    attachError: string;
    retryBtn: string;
    failedToSend: string;
    hintEnter: string;
  };
  saved: {
    title: string;
    subtitle: string;
    positionsTab: (count: number) => string;
    analysesTab: (count: number) => string;
    emptyPosTitle: string;
    emptyPosDesc: string;
    browseExplorerBtn: string;
    emptyAnalTitle: string;
    emptyAnalDesc: string;
    startAnalysisBtn: string;
    savedPrefix: string;
    markersSuffix: string;
    typeSetup: string;
    typeRadiograph: string;
    typeDefault: string;
  };
  profile: {
    savedPositions: string;
    savedAnalyses: string;
    learningPreferences: string;
    displayNameLabel: string;
    programLabel: string;
    languageLabel: string;
    saveBtn: string;
    savedNotice: string;
    resetBtn: string;
    dbTitle: string;
    dbDescPrefix: string;
    dbDescSuffix: string;
  };
  credits: {
    designedBy: string;
    creatorName: string;
    copyright: string;
    aboutTitle: string;
    projectNameLabel: string;
    projectNameValue: string;
    creatorLabel: string;
    yearLabel: string;
    yearValue: string;
    description: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterRadiograph: string;
    filterSetup: string;
    loadingText: string;
    storageErrorTitle: string;
    retryBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    startAnalysisBtn: string;
    noMatchesTitle: string;
    noMatchesDesc: string;
    viewFullBtn: string;
    exportPdfBtn: string;
    exportingPdfBtn: string;
    deleteBtn: string;
    confirmDeleteBtn: string;
    cancelDeleteBtn: string;
    countLabel: (count: number) => string;
    projectionLabel: string;
    pdfError: string;
    storagePrivacyNote: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  en: {
    common: {
      radioguide: 'RADIOGUIDE',
      tagline: 'Understand Every Position',
      hello: 'Hello',
      goodMorning: 'GOOD MORNING',
      goodAfternoon: 'GOOD AFTERNOON',
      goodEvening: 'GOOD EVENING',
      backToHome: 'Back to Home',
      backToList: 'Back to projections list',
      selectLanguage: 'Select language',
      english: 'English',
      arabic: 'العربية',
      profileSettings: 'Profile & Settings',
    },
    nav: {
      home: 'Home',
      analysis: 'AI Analysis',
      history: 'Analysis History',
      explorer: 'Explorer',
      chat: 'AI Chat',
      saved: 'Saved',
      profile: 'Profile',
    },
    home: {
      aiPowered: 'AI Powered',
      heroTitle: 'Master Radiographic Positioning.',
      heroSubtitle: 'Analyze images. Explore positions. Learn smarter.',
      analyzeCta: 'Analyze an image',
      exploreTools: 'Explore Tools',
      tool1Title: 'AI Image Analysis',
      tool1Desc: 'Upload and analyze radiographic positioning images.',
      tool2Title: 'Positioning Explorer',
      tool2Desc: 'Explore body parts, projections, and positioning techniques.',
      tool3Title: 'AI Learning Chat',
      tool3Desc: 'Ask questions and learn with your AI radiography assistant.',
    },
    analysis: {
      title: 'AI Image Analysis',
      subtitle: 'Analyze positioning setups & X-ray radiographs',
      newImage: 'New Image',
      uploadTitle: 'Upload Positioning Setup or X-Ray Image',
      uploadSubtitle:
        'Supports JPG, JPEG, PNG, and WebP. Your original image stays unchanged while AI annotations render on a toggleable layer.',
      selectImageBtn: 'Select Image from Device',
      setupTitle: 'Positioning Setup Photos',
      setupDesc:
        'Patient posture, X-ray tube orientation, detector placement, and alignment cues.',
      xrayTitle: 'Radiographic Images (X-Rays)',
      xrayDesc:
        'Projection identification, rotation/inspiration evaluation, and visible anatomy landmarks.',
      imageTypeLabel: 'Image Type Identification',
      modeAutomatic: 'Automatic Detection',
      modeSetup: 'Positioning Setup',
      modeRadiograph: 'Radiographic Image',
      analyzeBtn: 'Analyze Image',
      reanalyzeBtn: 'Re-Analyze Image',
      analyzingBtn: 'Analyzing with Gemini Vision...',
      readyTitle: 'Ready to Analyze',
      readyDesc:
        'Confirm the image type on the left (or leave on Automatic Detection) and tap Analyze Image to generate positioning breakdown and visual markers.',
      loadingTitle: 'Evaluating Radiographic & Positioning Features',
      loadingDesc:
        'Separating directly observed evidence from standard textbook reference factors...',
      errorTitle: 'Analysis Interrupted',
      saveBtn: 'Save',
      savedBtn: 'Saved',
      askAiBtn: 'Ask AI About Image',
      detectedSetup: 'Positioning Setup Photo',
      detectedRadiograph: 'Radiographic Image (X-Ray)',
      detectedUncertain: 'Uncertain / Non-Radiographic',
      secProjection: 'Identified Projection',
      secPatientPos: 'Patient Position',
      secPartPos: 'Part Position',
      secCentralRay: 'Central Ray (CR)',
      secImageReceptor: 'Image Receptor (IR)',
      secSid: 'SID (Source-to-Image Distance)',
      secEvaluation: 'Positioning Evaluation',
      secErrors: 'Possible Positioning Errors',
      secExplanation: 'Educational Explanation',
      statusAdequate: 'Observed Adequate',
      statusIssue: 'Potential Issue',
      statusCannotVerify: 'Cannot Verify',
      noErrors: 'No specific positioning errors identified from the available view.',
      impactLabel: 'Impact',
      correctionLabel: 'Correction',
      languageMismatchHint: 'Analysis was generated in another language.',
      reanalyzeInLangBtn: 'Update Analysis in English',
      genericError: 'Analysis failed. Please try again.',
      serverError: 'Server error occurred while processing the image. Please try again.',
      invalidResponse: 'Invalid server response.',
      incompleteResponse: 'Incomplete analysis returned from server.',
      fileReadError: 'Could not process the selected image file.',
      xrayAnalysisTitle: 'X-ray Analysis',
      sidebarTagline: 'Learn. Position. Analyze.',
      projectionIdentified: 'Projection Identified',
      factorPatient: 'Patient Position',
      factorPart: 'Part Position',
      factorCr: 'CR',
      factorSid: 'SID',
      factorRespiration: 'Respiration',
      respirationUnavailable: 'Not applicable',
      imageQualityTitle: 'Image Quality',
      qualityGood: 'Good Quality',
      qualityNeedsReview: 'Needs Review',
      qualityLimited: 'Limited View',
      qualityUncertain: 'Uncertain View',
      recommendedCorrections: 'Recommended Corrections',
      keyTakeawaysTitle: 'Key Takeaways',
      learnMore: 'Learn More',
      showLess: 'Show Less',
      saveAnalysisBtn: 'Save Analysis',
      savedAnalysisBtn: 'Analysis Saved',
      analyzeAnotherBtn: 'Analyze Another Image',
      tabKeyStructures: 'Key Structures',
      tabAnatomy: 'Anatomy',
      tabImageEvaluation: 'Image Evaluation',
      noStructuresYet: 'No interactive landmarks detected for this image.',
      clickFactorHint: 'Select any parameter above to inspect epistemic source & details.',
      exportPdfBtn: 'Export PDF Report',
      exportingPdfBtn: 'Generating PDF...',
      pdfError: 'Could not generate the PDF report. Please try again.',
      savingBtn: 'Saving...',
      duplicateSavedNotice: 'This analysis is already saved in Analysis History.',
      storageErrorTitle: 'Unable to save analysis',
    },
    annotations: {
      markersCount: (count) => `${count} AI visual overlay markers`,
      originalPreserved: 'Original image preserved',
      hide: 'Hide Annotations',
      show: 'Show Annotations',
      confidenceLabel: 'Confidence',
      confidenceHigh: 'High',
      confidenceModerate: 'Moderate',
      confidenceApproximate: 'Approximate',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetZoom: 'Reset zoom',
      fullscreen: 'Fullscreen viewer',
      exitFullscreen: 'Close fullscreen',
      selectMarkerHint: 'Tap a marker on the image or below to inspect its anatomical explanation.',
    },
    epistemic: {
      visually_observed: 'Visually Observed',
      standard_textbook: 'Standard Textbook',
      ai_estimate: 'AI Estimate',
      cannot_determine: 'Cannot Be Determined',
    },
    explorer: {
      title: 'Positioning Explorer',
      subtitle: 'Select an anatomical region to explore standard projections',
      searchPlaceholder: 'Search projection, landmark, or Arabic title...',
      noMatchesTitle: 'No matching projections',
      noMatchesDesc:
        'Try searching for Chest, Caldwell, Lumbar, Mortise, or Pelvis.',
      crShort: 'CR',
      askAiTutor: 'Ask AI Tutor',
      askAiShort: 'Ask AI',
      altTitleLabel: 'Arabic Title',
      clinicalNoteLabel: 'Clinical Note',
      groupPositioning: 'Patient & Part Position',
      groupTechnical: 'Central Ray, SID & Image Receptor',
      groupAnatomy: 'Anatomy Demonstrated',
      groupCriteria: 'Image Evaluation Criteria',
      groupErrors: 'Common Positioning Errors',
      patientPosition: 'Patient Position',
      partPosition: 'Part Position',
      centralRay: 'Central Ray (CR)',
      sid: 'SID',
      irPlacement: 'Image Receptor Placement',
      respirationCollimation: 'Respiration & Collimation',
      radiographicSign: 'Radiographic Sign',
      correction: 'Correction',
      schematicHeader: 'Beam & Positioning Schematic',
      tubeLabel: 'TUBE',
      partLabel: 'PART',
      difficulty: {
        Foundational: 'Foundational',
        Intermediate: 'Intermediate',
        Advanced: 'Advanced',
      },
    },
    chat: {
      title: 'AI Learning Chat',
      subtitle: 'Radiology & positioning learning companion',
      brandName: 'RadioGuide AI',
      newChat: 'New Chat',
      contextPrefix: 'Context',
      contextDesc: 'Follow-up questions use this image analysis',
      guidePrefix: 'Guide',
      guideDesc: 'Positioning guide context active',
      emptyTitle: 'Ask RadioGuide AI',
      emptyDesc:
        'Explore radiographic positioning, X-ray, CT, MRI, ultrasound, anatomy, and radiation physics.',
      suggestions: [
        {
          id: 'explain',
          title: 'Explain an X-ray',
          desc: 'Evaluate anatomy, projection & positioning criteria',
          prompt:
            'Walk me through a systematic way to evaluate a chest X-ray and spot common positioning errors.',
        },
        {
          id: 'concept',
          title: 'Learn a Concept',
          desc: 'X-ray, CT, MRI, Ultrasound & Radiation Physics',
          prompt:
            'Explain the difference between T1 and T2 weighting in MRI and how fluids appear on each.',
        },
        {
          id: 'quiz',
          title: 'Test My Knowledge',
          desc: 'Practice with a clinical positioning scenario',
          prompt:
            'Quiz me with one practical radiographic positioning question and wait for my answer before revealing the explanation.',
        },
        {
          id: 'anything',
          title: 'Ask Anything',
          desc: 'Type your own question or upload an image',
          prompt: '',
        },
      ],
      thinking: 'RadioGuide AI is typing...',
      imageAttached: 'Image attached to message',
      placeholder: 'Message RadioGuide AI...',
      attachAria: 'Attach or upload image',
      sendAria: 'Send message',
      defaultImagePrompt: 'Please review and explain this medical imaging photo.',
      genericError: 'Failed to get AI response.',
      attachError: 'Unable to attach image.',
      retryBtn: 'Retry',
      failedToSend: 'Could not reach RadioGuide AI.',
      hintEnter: 'Enter to send · Shift+Enter for new line',
    },
    saved: {
      title: 'Saved Library',
      subtitle: 'Quick access to bookmarked projections and past image analyses',
      positionsTab: (count) => `Positions (${count})`,
      analysesTab: (count) => `Image Analyses (${count})`,
      emptyPosTitle: 'No saved positions yet',
      emptyPosDesc:
        'Bookmark any projection in Positioning Explorer to review its CR, SID, and evaluation criteria here.',
      browseExplorerBtn: 'Browse Positioning Explorer',
      emptyAnalTitle: 'No saved analyses yet',
      emptyAnalDesc:
        'Upload a positioning setup or radiograph in AI Image Analysis and save it to revisit annotations anytime.',
      startAnalysisBtn: 'Start AI Image Analysis',
      savedPrefix: 'Saved',
      markersSuffix: 'markers',
      typeSetup: 'Positioning Setup',
      typeRadiograph: 'Radiograph',
      typeDefault: 'Image Analysis',
    },
    profile: {
      savedPositions: 'Saved Positions',
      savedAnalyses: 'Saved Analyses',
      learningPreferences: 'Learning Preferences',
      displayNameLabel: 'Display Name',
      programLabel: 'Program / Rotation Focus',
      languageLabel: 'Application & AI Language',
      saveBtn: 'Save Preferences',
      savedNotice: 'Preferences Saved',
      resetBtn: 'Reset Local Data',
      dbTitle: 'Data Persistence Architecture',
      dbDescPrefix:
        'Currently persisting saved positions, image analyses, and study preferences locally in your browser',
      dbDescSuffix:
        'Repository interfaces are structured for direct Firebase Firestore or Supabase Postgres cloud sync when configured.',
    },
    credits: {
      designedBy: 'Designed & Developed by',
      creatorName: 'Mohamed Khira',
      copyright: '© 2026 RadioGuide. All Rights Reserved.',
      aboutTitle: 'About RadioGuide',
      projectNameLabel: 'Project',
      projectNameValue: 'RadioGuide',
      creatorLabel: 'Creator',
      yearLabel: 'Year',
      yearValue: '2026',
      description:
        'An AI-powered radiography positioning assistant designed to help radiology and medical imaging students understand projections, technical factors, and radiographic image evaluation.',
    },
    history: {
      title: 'Analysis History',
      subtitle: 'Reopen saved radiographic analyses, review full images, and export PDF reports',
      searchPlaceholder: 'Search examination, projection, date, or findings...',
      filterAll: 'All',
      filterRadiograph: 'Radiographs',
      filterSetup: 'Positioning Setups',
      loadingText: 'Loading saved analysis history...',
      storageErrorTitle: 'Persistent Storage Issue',
      retryBtn: 'Retry',
      emptyTitle: 'No saved analyses yet',
      emptyDesc:
        'Analyze an X-ray or positioning photo and tap Save Analysis to keep the original image and results here.',
      startAnalysisBtn: 'Start AI Image Analysis',
      noMatchesTitle: 'No matching analyses',
      noMatchesDesc: 'Try searching a different projection name, body region, or keyword.',
      viewFullBtn: 'View Full Analysis',
      exportPdfBtn: 'Export PDF',
      exportingPdfBtn: 'Exporting...',
      deleteBtn: 'Delete',
      confirmDeleteBtn: 'Confirm Delete',
      cancelDeleteBtn: 'Cancel',
      countLabel: (count) => `${count} ${count === 1 ? 'record' : 'records'}`,
      projectionLabel: 'Projection',
      pdfError: 'Could not export PDF report. Please try again.',
      storagePrivacyNote:
        'Saved privately in persistent on-device IndexedDB storage so full-resolution radiographs stay private and available after refresh.',
    },
  },
  ar: {
    common: {
      radioguide: 'RADIOGUIDE',
      tagline: 'افهم كل وضعية تصوير',
      hello: 'أهلاً بك',
      goodMorning: 'صباح الخير',
      goodAfternoon: 'مساء الخير',
      goodEvening: 'مساء الخير',
      backToHome: 'العودة إلى الرئيسية',
      backToList: 'العودة إلى قائمة الوضعيات',
      selectLanguage: 'اختر اللغة',
      english: 'English',
      arabic: 'العربية',
      profileSettings: 'الملف الشخصي والإعدادات',
    },
    nav: {
      home: 'الرئيسية',
      analysis: 'تحليل الصور',
      history: 'سجل التحليلات',
      explorer: 'مستكشف الوضعيات',
      chat: 'المحادثة التعليمية',
      saved: 'المحفوظات',
      profile: 'الملف الشخصي',
    },
    home: {
      aiPowered: 'مدعوم بالذكاء الاصطناعي',
      heroTitle: 'أتقن وضعيات التصوير الشعاعي.',
      heroSubtitle: 'حلّل الصور. استكشف الوضعيات. تعلّم بذكاء.',
      analyzeCta: 'تحليل صورة الآن',
      exploreTools: 'استكشف الأدوات',
      tool1Title: 'تحليل الصور بالذكاء الاصطناعي',
      tool1Desc: 'ارفع صور وضعيات التصوير أو الأشعة لتحليلها وتوضيح نقاطها.',
      tool2Title: 'مستكشف الوضعيات',
      tool2Desc: 'استكشف أجزاء الجسم والاسقاطات الشعاعية وتقنيات التصوير.',
      tool3Title: 'المحادثة التعليمية الذكية',
      tool3Desc: 'اطرح الأسئلة وتعلّم مع مساعدك الذكي في التصوير الشعاعي.',
    },
    analysis: {
      title: 'تحليل الصور بالذكاء الاصطناعي',
      subtitle: 'تحليل صور إعداد الوضعيات وصور الأشعة السينية',
      newImage: 'صورة جديدة',
      uploadTitle: 'ارفع صورة إعداد الوضعية أو صورة الأشعة (X-Ray)',
      uploadSubtitle:
        'يدعم صيغ JPG و JPEG و PNG و WebP. تبقى صورتك الأصلية دون تعديل بينما تظهر العلامات التوضيحية في طبقة مستقلة قابلة للإخفاء.',
      selectImageBtn: 'اختر صورة من الجهاز',
      setupTitle: 'صور إعداد الوضعية (Positioning Setup)',
      setupDesc:
        'وضعية المريض، اتجاه أنبوب الأشعة، موضع مستقبل الصورة (IR)، ومحاور المحاذاة.',
      xrayTitle: 'صور الأشعة السينية (Radiographs)',
      xrayDesc:
        'تحديد نوع الإسقاط، تقييم الدوران والشهيق، والمعالم التشريحية الظاهرة.',
      imageTypeLabel: 'تحديد نوع الصورة',
      modeAutomatic: 'كشف تلقائي',
      modeSetup: 'إعداد الوضعية',
      modeRadiograph: 'صورة أشعة سينية',
      analyzeBtn: 'تحليل الصورة',
      reanalyzeBtn: 'إعادة تحليل الصورة',
      analyzingBtn: 'جاري التحليل عبر Gemini Vision...',
      readyTitle: 'جاهز للتحليل',
      readyDesc:
        'تأكد من اختيار نوع الصورة (أو اتركه على الكشف التلقائي) ثم اضغط على تحليل الصورة لعرض التفاصيل والعلامات التوضيحية.',
      loadingTitle: 'جاري تقييم معايير التصوير والوضعية',
      loadingDesc:
        'يتم فصل الملاحظات المرئية المباشرة عن القيم المرجعية القياسية في الكتب...',
      errorTitle: 'تعذّر إكمال التحليل',
      saveBtn: 'حفظ',
      savedBtn: 'تم الحفظ',
      askAiBtn: 'اسأل المساعد عن الصورة',
      detectedSetup: 'صورة إعداد الوضعية',
      detectedRadiograph: 'صورة أشعة سينية (X-Ray)',
      detectedUncertain: 'غير مؤكد / صورة غير شعاعية',
      secProjection: 'الإسقاط المحدّد (Projection)',
      secPatientPos: 'وضعية المريض (Patient Position)',
      secPartPos: 'وضعية الجزء المصوَّر (Part Position)',
      secCentralRay: 'الأشعة المركزية (CR)',
      secImageReceptor: 'مستقبل الصورة (IR)',
      secSid: 'المسافة البؤرية (SID)',
      secEvaluation: 'تقييم الوضعية الشعاعية',
      secErrors: 'الأخطاء المحتملة في الوضعية',
      secExplanation: 'الشرح التعليمي',
      statusAdequate: 'ملاحظ ومناسب',
      statusIssue: 'ملاحظة محتملة',
      statusCannotVerify: 'يتعذّر التحقق',
      noErrors: 'لم يتم رصد أخطاء وضعية محددة من خلال العرض المتاح.',
      impactLabel: 'التأثير',
      correctionLabel: 'التصحيح',
      languageMismatchHint: 'تم إنشاء هذا التحليل بلغة أخرى.',
      reanalyzeInLangBtn: 'تحديث التحليل بالعربية',
      genericError: 'تعذّر إكمال تحليل الصورة. يرجى المحاولة مرة أخرى.',
      serverError: 'حدث خطأ في الخادم أثناء معالجة الصورة. يرجى المحاولة مرة أخرى.',
      invalidResponse: 'استجابة غير صالحة من الخادم.',
      incompleteResponse: 'تم إرجاع نتيجة تحليل غير مكتملة من الخادم.',
      fileReadError: 'تعذرت معالجة ملف الصورة المختار.',
      xrayAnalysisTitle: 'تحليل الأشعة السينية',
      sidebarTagline: 'تعلّم. اضبط الوضعية. حلّل.',
      projectionIdentified: 'الإسقاط المحدّد',
      factorPatient: 'وضعية المريض',
      factorPart: 'وضعية الجزء',
      factorCr: 'CR',
      factorSid: 'SID',
      factorRespiration: 'التنفس',
      respirationUnavailable: 'غير منطبق',
      imageQualityTitle: 'جودة الصورة',
      qualityGood: 'جودة جيدة',
      qualityNeedsReview: 'تحتاج مراجعة',
      qualityLimited: 'رؤية محدودة',
      qualityUncertain: 'صورة غير مؤكدة',
      recommendedCorrections: 'التصحيحات الموصى بها',
      keyTakeawaysTitle: 'أبرز النقاط التعليمية',
      learnMore: 'عرض المزيد',
      showLess: 'عرض أقل',
      saveAnalysisBtn: 'حفظ التحليل',
      savedAnalysisBtn: 'تم حفظ التحليل',
      analyzeAnotherBtn: 'تحليل صورة أخرى',
      tabKeyStructures: 'المعالم الرئيسية',
      tabAnatomy: 'التشريح',
      tabImageEvaluation: 'تقييم الصورة',
      noStructuresYet: 'لم يتم رصد معالم توضيحية تفاعلية لهذه الصورة.',
      clickFactorHint: 'اضغط على أي معيار أعلاه لعرض المصدر العلمي والتفاصيل.',
      exportPdfBtn: 'تصدير تقرير PDF',
      exportingPdfBtn: 'جاري إنشاء PDF...',
      pdfError: 'تعذر إنشاء تقرير PDF. يرجى المحاولة مرة أخرى.',
      savingBtn: 'جاري الحفظ...',
      duplicateSavedNotice: 'هذا التحليل محفوظ بالفعل في سجل التحليلات.',
      storageErrorTitle: 'تعذر حفظ التحليل',
    },
    annotations: {
      markersCount: (count) => `${count} علامات توضيحية بالذكاء الاصطناعي`,
      originalPreserved: 'الصورة الأصلية محفوظة كما هي',
      hide: 'إخفاء العلامات',
      show: 'إظهار العلامات',
      confidenceLabel: 'مستوى الثقة',
      confidenceHigh: 'مرتفع',
      confidenceModerate: 'متوسط',
      confidenceApproximate: 'تقريبي',
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      resetZoom: 'إعادة ضبط التكبير',
      fullscreen: 'عرض بملء الشاشة',
      exitFullscreen: 'إغلاق ملء الشاشة',
      selectMarkerHint: 'اضغط على أي علامة في الصورة أو أدناه لعرض شرحها التشريحي.',
    },
    epistemic: {
      visually_observed: 'ملاحظ بصرياً',
      standard_textbook: 'مرجع كتابي قياسي',
      ai_estimate: 'تقدير بالذكاء الاصطناعي',
      cannot_determine: 'لا يمكن تحديده',
    },
    explorer: {
      title: 'مستكشف الوضعيات',
      subtitle: 'اختر المنطقة التشريحية لاستعراض الإسقاطات القياسية',
      searchPlaceholder: 'ابحث عن وضعية، معلم تشريحي، أو اسم الإسقاط...',
      noMatchesTitle: 'لا توجد وضعيات مطابقة',
      noMatchesDesc:
        'جرّب البحث عن الصدر، الجمجمة، العمود الفقري، الكاحل، أو الحوض.',
      crShort: 'CR',
      askAiTutor: 'اسأل المعلّم الذكي',
      askAiShort: 'اسأل الذكاء',
      altTitleLabel: 'المصطلح الإنجليزي',
      clinicalNoteLabel: 'ملاحظة سريرية',
      groupPositioning: 'وضعية المريض والجزء المصوَّر',
      groupTechnical: 'الأشعة المركزية (CR) و SID ومستقبل الصورة (IR)',
      groupAnatomy: 'التشريح الظاهر في الصورة',
      groupCriteria: 'معايير تقييم جودة الصورة',
      groupErrors: 'الأخطاء الشائعة في الوضعية',
      patientPosition: 'وضعية المريض',
      partPosition: 'وضعية الجزء المصوَّر',
      centralRay: 'الأشعة المركزية (CR)',
      sid: 'المسافة البؤرية (SID)',
      irPlacement: 'موضع وحجم مستقبل الصورة (IR)',
      respirationCollimation: 'التنفس وتحديد الحقل (Collimation)',
      radiographicSign: 'العلامة الشعاعية',
      correction: 'التصحيح',
      schematicHeader: 'مخطط مسار الأشعة والوضعية',
      tubeLabel: 'الأنبوب',
      partLabel: 'الجزء',
      difficulty: {
        Foundational: 'أساسي',
        Intermediate: 'متوسط',
        Advanced: 'متقدم',
      },
    },
    chat: {
      title: 'المحادثة التعليمية الذكية',
      subtitle: 'رفيقك الذكي لتعلّم الأشعة ووضعيات التصوير',
      brandName: 'RadioGuide AI',
      newChat: 'محادثة جديدة',
      contextPrefix: 'السياق',
      contextDesc: 'تعتمد الأسئلة التالية على تحليل هذه الصورة',
      guidePrefix: 'الدليل',
      guideDesc: 'سياق دليل الوضعية مفعّل',
      emptyTitle: 'اسأل RadioGuide AI',
      emptyDesc:
        'تعلّم وضعيات التصوير الشعاعي، الأشعة السينية (X-ray)، التصوير المقطعي (CT)، الرنين المغناطيسي (MRI)، السونار، التشريح والفيزياء الإشعاعية.',
      suggestions: [
        {
          id: 'explain',
          title: 'اشرح صورة أشعة سينية',
          desc: 'تحليل التشريح ومعايير تقييم الوضعية',
          prompt:
            'اشرح لي طريقة منهجية لتقييم صورة أشعة الصدر واكتشاف أخطاء الوضعية الشائعة.',
        },
        {
          id: 'concept',
          title: 'تعلّم مفهوماً',
          desc: 'الأشعة السينية، CT، MRI، السونار والفيزياء',
          prompt:
            'اشرح الفرق بين وزن T1 و T2 في التصوير بالرنين المغناطيسي (MRI) وكيف تظهر السوائل في كل منهما.',
        },
        {
          id: 'quiz',
          title: 'اختبر معلوماتي',
          desc: 'تدريب عملي بسؤال في وضعيات التصوير',
          prompt:
            'اطرح عليّ سؤالاً سريرياً واحداً حول وضعيات التصوير الشعاعي وانتظر إجابتي قبل عرض الشرح.',
        },
        {
          id: 'anything',
          title: 'اسأل عن أي شيء',
          desc: 'اكتب سؤالك الخاص أو أرفق صورة مباشرة',
          prompt: '',
        },
      ],
      thinking: 'RadioGuide AI يكتب الآن...',
      imageAttached: 'تم إرفاق صورة مع الرسالة',
      placeholder: 'اكتب رسالتك إلى RadioGuide AI...',
      attachAria: 'إرفاق أو رفع صورة',
      sendAria: 'إرسال الرسالة',
      defaultImagePrompt: 'يرجى مراجعة وشرح صورة التصوير الطبي المرفقة.',
      genericError: 'تعذّر الحصول على استجابة من المساعد الذكي.',
      attachError: 'تعذّر إرفاق الصورة.',
      retryBtn: 'إعادة المحاولة',
      failedToSend: 'تعذّر الاتصال بـ RadioGuide AI.',
      hintEnter: 'Enter للإرسال · Shift+Enter لسطر جديد',
    },
    saved: {
      title: 'المكتبة المحفوظة',
      subtitle: 'وصول سريع إلى الوضعيات المرجعية وتحليلات الصور السابقة',
      positionsTab: (count) => `الوضعيات (${count})`,
      analysesTab: (count) => `تحليلات الصور (${count})`,
      emptyPosTitle: 'لا توجد وضعيات محفوظة بعد',
      emptyPosDesc:
        'احفظ أي إسقاط من مستكشف الوضعيات للرجوع السريع إلى الأشعة المركزية (CR) و SID ومعايير التقييم.',
      browseExplorerBtn: 'تصفح مستكشف الوضعيات',
      emptyAnalTitle: 'لا توجد تحليلات محفوظة بعد',
      emptyAnalDesc:
        'ارفع صورة وضعية أو أشعة في تحليل الصور واحفظها لمراجعة العلامات التوضيحية في أي وقت.',
      startAnalysisBtn: 'ابدأ تحليل صورة',
      savedPrefix: 'تم الحفظ في',
      markersSuffix: 'علامات',
      typeSetup: 'إعداد الوضعية',
      typeRadiograph: 'صورة أشعة',
      typeDefault: 'تحليل صورة',
    },
    profile: {
      savedPositions: 'الوضعيات المحفوظة',
      savedAnalyses: 'التحليلات المحفوظة',
      learningPreferences: 'تفضيلات التعلّم',
      displayNameLabel: 'الاسم الظاهر',
      programLabel: 'التخصص / المرحلة التدريبية',
      languageLabel: 'لغة التطبيق والذكاء الاصطناعي',
      saveBtn: 'حفظ التفضيلات',
      savedNotice: 'تم حفظ التفضيلات',
      resetBtn: 'إعادة ضبط البيانات المحلية',
      dbTitle: 'بنية حفظ البيانات',
      dbDescPrefix:
        'يتم حالياً حفظ الوضعيات المحفوظة وتحليلات الصور وتفضيلات التعلّم محلياً في متصفحك',
      dbDescSuffix:
        'الواجهات البرمجية لقاعدة البيانات جاهزة للربط المباشر مع Firebase Firestore أو Supabase Postgres عند التفعيل.',
    },
    credits: {
      designedBy: 'تصميم وتطوير',
      creatorName: 'محمد خيرة',
      copyright: '© 2026 RadioGuide. جميع الحقوق محفوظة.',
      aboutTitle: 'حول RadioGuide',
      projectNameLabel: 'المشروع',
      projectNameValue: 'RadioGuide',
      creatorLabel: 'المطوّر',
      yearLabel: 'السنة',
      yearValue: '2026',
      description:
        'مساعد تعليمي ذكي لوضعيات التصوير الشعاعي، صُمم لمساعدة طلاب الأشعة والتصوير الطبي على فهم الإسقاطات والمعايير التقنية وتقييم الصور الإشعاعية بدقة.',
    },
    history: {
      title: 'سجل التحليلات',
      subtitle: 'أعد فتح التحليلات المحفوظة، واستعرض الصور الأصلية، وصدّر تقارير PDF',
      searchPlaceholder: 'ابحث باسم الفحص، الإسقاط، التاريخ، أو الملاحظات...',
      filterAll: 'الكل',
      filterRadiograph: 'صور الأشعة',
      filterSetup: 'إعداد الوضعيات',
      loadingText: 'جاري تحميل سجل التحليلات المحفوظة...',
      storageErrorTitle: 'مشكلة في التخزين الدائم',
      retryBtn: 'إعادة المحاولة',
      emptyTitle: 'لا توجد تحليلات محفوظة بعد',
      emptyDesc:
        'حلّل صورة أشعة أو إعداد وضعية واضغط على حفظ التحليل للاحتفاظ بالصورة الأصلية والنتائج هنا.',
      startAnalysisBtn: 'ابدأ تحليل صورة',
      noMatchesTitle: 'لا توجد تحليلات مطابقة',
      noMatchesDesc: 'جرّب البحث باسم إسقاط مختلف أو منطقة تشريحية أو كلمة مفتاحية.',
      viewFullBtn: 'عرض التحليل الكامل',
      exportPdfBtn: 'تصدير PDF',
      exportingPdfBtn: 'جاري التصدير...',
      deleteBtn: 'حذف',
      confirmDeleteBtn: 'تأكيد الحذف',
      cancelDeleteBtn: 'إلغاء',
      countLabel: (count) => `${count} ${count === 1 ? 'تحليل' : 'تحليلات'}`,
      projectionLabel: 'الإسقاط',
      pdfError: 'تعذر تصدير تقرير PDF. يرجى المحاولة مرة أخرى.',
      storagePrivacyNote:
        'تُحفظ التحليلات بشكل خاص ودائم على جهازك عبر IndexedDB للحفاظ على جودة صور الأشعة بعد إعادة التحميل دون مشاركتها علناً.',
    },
  },
};
