export type SiteDef = {
  code: string;
  name: string;
  shortName: string;
};

/** Four CSKCB sites — identifier system https://viethuong.vn/fhir/sid/ma-cskcb */
export const SITES: readonly SiteDef[] = [
  { code: '75440', name: 'PKĐK Việt Hương CN Tân Phú', shortName: 'Tân Phú' },
  { code: '75298', name: 'PKĐK Việt Hương – Định Quán', shortName: 'Định Quán' },
  { code: '75461', name: 'PKĐK Việt Hương Phú Túc', shortName: 'Phú Túc' },
  { code: '75466', name: 'PKĐK Việt Hương Vĩnh Cửu', shortName: 'Vĩnh Cửu' },
] as const;

export const MA_CSKCB_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-cskcb';
