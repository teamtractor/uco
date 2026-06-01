import QRCode from 'qrcode';

export async function printQRLabel(unit) {
  if (!unit.qr_code_id) return;

  const qrDataUrl = await QRCode.toDataURL(unit.qr_code_id, {
    width: 200,
    margin: 1,
    color: { dark: '#000', light: '#fff' }
  });

  const year = unit.year || '';
  const make = unit.make || '';
  const model = unit.model || '';
  const desc = `${year} ${make} ${model}`.trim();

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>QR Label</title>
        <style>
          body { margin: 0; padding: 10mm; font-family: Arial, sans-serif; }
          .label {
            width: 100mm;
            height: 100mm;
            border: 1px solid #ccc;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8mm;
            background: white;
          }
          .qr { width: 80mm; height: 80mm; }
          .text {
            text-align: center;
            font-size: 14pt;
            font-weight: bold;
            color: #333;
          }
          .stock { font-size: 12pt; color: #0066cc; margin-bottom: 4mm; }
          .desc { font-size: 9pt; color: #666; }
        </style>
      </head>
      <body>
        <div class="label">
          <img src="${qrDataUrl}" class="qr" />
          <div class="text">
            <div class="stock">${unit.qr_code_id}</div>
            <div class="desc">${desc}</div>
          </div>
        </div>
      </body>
    </html>
  `;

  const printWindow = window.open('', '', 'width=200,height=300');
  printWindow.document.write(html);
  printWindow.document.close();
  setTimeout(() => printWindow.print(), 100);
}