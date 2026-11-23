/**
 * Seed tồn kho demo (Paracetamol…) cho 4 CSKCB qua viethuong-core.
 * npm run seed:pharmacy
 */
const CORE = process.env.VIETHUONG_CORE_URL || 'http://localhost:4100';

/** Mã khớp medicationCodeFromMr() trên HIS (toa fake dùng tên này). */
const MEDS = [
  {
    medicationCode: 'PARACETAMOL-500MG-FAKE',
    medicationName: 'Paracetamol 500mg (fake)',
    lotNumber: 'LOT-PARA-A',
    expiryDate: '2027-06-30',
    qty: 500,
    unitCost: 500,
    sellPrice: 1200,
  },
  {
    medicationCode: 'PARACETAMOL-500MG-FAKE',
    medicationName: 'Paracetamol 500mg (fake)',
    lotNumber: 'LOT-PARA-B',
    expiryDate: '2026-12-31',
    qty: 200,
    unitCost: 480,
    sellPrice: 1200,
  },
  {
    medicationCode: 'AMOXICILLIN-500MG',
    medicationName: 'Amoxicillin 500mg',
    lotNumber: 'LOT-AMOX-01',
    expiryDate: '2027-03-15',
    qty: 300,
    unitCost: 1200,
    sellPrice: 2500,
  },
];

async function main() {
  const health = await fetch(`${CORE}/health`).then((r) => r.json());
  if (!health.ok) throw new Error('core offline');

  for (const cskcb of ['75440', '75298', '75461', '75466']) {
    console.log(`CSKCB ${cskcb}`);
    for (const m of MEDS) {
      const res = await fetch(`${CORE}/stock/receive`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ cskcbCode: cskcb, warehouseCode: 'le', ...m }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || res.statusText);
      console.log(`  ${m.medicationCode} ${m.lotNumber} → ${body.docNumber}`);
    }
  }
  console.log('\nDone. FEFO sẽ ưu tiên LOT-PARA-B (HSD sớm hơn) khi cấp Paracetamol.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
