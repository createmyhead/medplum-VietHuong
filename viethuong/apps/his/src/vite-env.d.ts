/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly MEDPLUM_BASE_URL?: string;
  readonly MEDPLUM_PROJECT_ID?: string;
  readonly VIETHUONG_CORE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
