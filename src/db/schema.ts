/**
 * RadioGuide Structured Database Schema
 * Designed for direct drop-in integration with Firebase Firestore or Supabase Postgres.
 */

export type EpistemicStatus =
  | 'visually_observed'
  | 'standard_textbook'
  | 'ai_estimate'
  | 'cannot_determine';

export type UploadedImageMode =
  | 'automatic'
  | 'positioning_setup'
  | 'radiographic_image';

export type DetectedImageType =
  | 'positioning_setup'
  | 'radiographic_image'
  | 'uncertain';

export type PreferredLanguage = 'en' | 'ar';

export type BodyPartRegionId =
  | 'chest'
  | 'abdomen'
  | 'skull'
  | 'spine'
  | 'upper-extremity'
  | 'lower-extremity'
  | 'pelvis';

/** Entity: Users */
export interface UserProfile {
  id: string;
  displayName: string;
  role: 'student' | 'educator' | 'technologist';
  academicLevel: string;
  preferredLanguage: PreferredLanguage;
  createdAt: string;
  updatedAt: string;
}

/** Entity: BodyParts */
export interface BodyPart {
  id: BodyPartRegionId;
  name: string;
  arabicName: string;
  summary: string;
  projectionCount: number;
  sortOrder: number;
}

/** Entity: TechnicalFactors */
export interface TechnicalFactors {
  id: string;
  projectionId: string;
  sid: string;
  centralRayAngle: string;
  centralRayLocation: string;
  imageReceptorSize: string;
  imageReceptorOrientation: 'portrait' | 'landscape' | 'varies';
  gridUsage: string;
  respirationInstruction: string;
  collimationNote: string;
}

/** Entity: EducationalImages */
export interface EducationalImage {
  id: string;
  projectionId: string;
  kind: 'schematic_diagram';
  title: string;
  caption: string;
  beamGeometryPreset:
    | 'chest-pa'
    | 'chest-lat'
    | 'chest-ap'
    | 'abdomen-ap'
    | 'skull-pa'
    | 'skull-lat'
    | 'skull-towne'
    | 'spine-cervical-lat'
    | 'spine-lumbar-ap'
    | 'spine-lumbar-lat'
    | 'upper-hand-pa'
    | 'upper-wrist-pa'
    | 'upper-shoulder-ap'
    | 'lower-knee-ap'
    | 'lower-ankle-mortise'
    | 'lower-foot-ap'
    | 'pelvis-ap'
    | 'hip-frog';
}

/** Entity: PositioningTechniques */
export interface PositioningTechnique {
  id: string;
  projectionId: string;
  patientPosition: string;
  partPosition: string;
  anatomyDemonstrated: string[];
  imageEvaluationCriteria: string[];
  commonPositioningErrors: Array<{
    error: string;
    appearance: string;
    correction: string;
  }>;
  clinicalNotes: string;
}

/** Entity: Projections */
export interface Projection {
  id: string;
  bodyPartId: BodyPartRegionId;
  positionName: string;
  shortCode: string;
  arabicTitle: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced';
  technique: PositioningTechnique;
  technicalFactors: TechnicalFactors;
  educationalImages: EducationalImage[];
}

export interface AnalysisField {
  value: string;
  epistemicStatus: EpistemicStatus;
  note: string;
}

export interface EvaluationCriterion {
  criterion: string;
  status: 'observed_adequate' | 'potential_issue' | 'cannot_verify';
  detail: string;
}

export interface PositioningErrorItem {
  error: string;
  impact: string;
  correction: string;
}

export type AnnotationType =
  | 'arrow'
  | 'landmark'
  | 'central_ray'
  | 'reference_point'
  | 'marker';

export interface VisualAnnotation {
  id: string;
  type: AnnotationType;
  label: string;
  /** X coordinate as percentage (0-100) from left */
  x: number;
  /** Y coordinate as percentage (0-100) from top */
  y: number;
  /** Optional target X (0-100) for directional arrows */
  targetX?: number;
  /** Optional target Y (0-100) for directional arrows */
  targetY?: number;
  confidence: 'high' | 'moderate' | 'approximate';
  epistemicNote: string;
}

export interface StructuredImageAnalysis {
  detectedImageType: DetectedImageType;
  imageTypeReasoning: string;
  identifiedProjection: AnalysisField;
  patientPosition: AnalysisField;
  partPosition: AnalysisField;
  centralRay: AnalysisField;
  imageReceptor: AnalysisField;
  sid: AnalysisField;
  respiration?: AnalysisField;
  positioningEvaluation: {
    summary: string;
    criteriaChecklist: EvaluationCriterion[];
  };
  possiblePositioningErrors: PositioningErrorItem[];
  keyTakeaway?: string;
  educationalExplanation: string;
  annotations: VisualAnnotation[];
}

/** Entity: ImageAnalyses */
export interface ImageAnalysisRecord {
  id: string;
  userId: string;
  title: string;
  examinationName?: string;
  language?: PreferredLanguage;
  imageHash?: string;
  requestedMode: UploadedImageMode;
  imageDataUrl: string;
  mimeType: string;
  analysis: StructuredImageAnalysis;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imageDataUrl?: string;
  mimeType?: string;
  timestamp: string;
}

/** Entity: ChatSessions */
export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  attachedAnalysisId?: string;
  attachedProjectionId?: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

/** Entity: SavedPositions */
export interface SavedPosition {
  id: string;
  userId: string;
  projectionId: string;
  bodyPartId: BodyPartRegionId;
  positionName: string;
  notes?: string;
  savedAt: string;
}

export interface DatabaseIntegrationMeta {
  activeDriver: 'local_storage';
  supportedCloudTargets: Array<'firebase_firestore' | 'supabase_postgres'>;
  schemaVersion: string;
}

export interface DatabaseAdapter {
  readonly meta: DatabaseIntegrationMeta;
  getUserProfile(): UserProfile;
  updateUserProfile(partial: Partial<UserProfile>): UserProfile;
  getSavedPositions(): SavedPosition[];
  savePosition(position: Omit<SavedPosition, 'id' | 'userId' | 'savedAt'>): SavedPosition;
  removeSavedPosition(projectionId: string): void;
  isPositionSaved(projectionId: string): boolean;
  getSavedAnalyses(): ImageAnalysisRecord[];
  saveAnalysis(record: Omit<ImageAnalysisRecord, 'id' | 'userId' | 'createdAt'>): ImageAnalysisRecord;
  removeAnalysis(analysisId: string): void;
  getChatSessions(): ChatSession[];
  saveChatSession(session: ChatSession): ChatSession;
  deleteChatSession(sessionId: string): void;
  clearAllUserData(): void;
}
