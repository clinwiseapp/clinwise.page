/**
 * Códigos de erro tratados pelo app.
 * Os do backend são os nomes dos enums de erro (`*ErrorsCode`) em PascalCase;
 * os do app são gerados localmente quando a resposta não traz `errors`.
 *
 * Equivalência com o contrato v0.1 (que usava SCREAMING_CASE):
 * UNAUTHORIZED → Unauthorized · PLAN_LIMIT_REACHED → PlanLimitReached ·
 * AUDIO_TOO_LONG → AudioTooLong · UNSUPPORTED_FORMAT → UnsupportedFormat ·
 * NOT_READY → NotReady · PROCESSING_FAILED → ProcessingFailed.
 */
export enum ErrorCode {
  // identity
  EMAIL_ALREADY_IN_USE = 'EmailAlreadyInUse',
  INVALID_CREDENTIALS = 'InvalidCredentials',
  ACCOUNT_LOCKED = 'AccountLocked',
  INVALID_REFRESH_TOKEN = 'InvalidRefreshToken',
  TOO_MANY_REQUESTS = 'TooManyRequests',

  // profile / privacy
  PHONE_ALREADY_IN_USE = 'PhoneAlreadyInUse',
  BANCA_NOT_FOUND = 'BancaNotFound',
  CONSENT_DOCUMENT_NOT_FOUND = 'ConsentDocumentNotFound',
  SCHOOL_NOT_FOUND = 'SchoolNotFound',
  ONBOARDING_INCOMPLETE = 'OnboardingIncomplete',

  // consultation / audio / resultados
  PLAN_LIMIT_REACHED = 'PlanLimitReached',
  AUDIO_TOO_LONG = 'AudioTooLong',
  UNSUPPORTED_FORMAT = 'UnsupportedFormat',
  AUDIO_NOT_UPLOADED = 'AudioNotUploaded',
  CONSENT_REQUIRED = 'ConsentRequired',
  CONSULTATION_NOT_FOUND = 'ConsultationNotFound',
  ALREADY_PROCESSED = 'AlreadyProcessed',
  NOT_READY = 'NotReady',
  PROCESSING_FAILED = 'ProcessingFailed',
  EXAM_ITEM_NOT_FOUND = 'ExamItemNotFound',

  // study
  TOPIC_NOT_FOUND = 'TopicNotFound',

  // App
  NETWORK_ERROR = 'NetworkError',
  UNAUTHORIZED = 'Unauthorized',
  NOT_FOUND = 'NotFound',
  UPLOAD_FAILED = 'UploadFailed',
  UNEXPECTED = 'Unexpected',
}
