// Generador de factura PDF — compartido entre Orders (acción rápida) y OrderDetail
import { formatPrice } from './currency';

const loadImageAsBase64 = (url) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                canvas.getContext('2d').drawImage(img, 0, 0);
                resolve(canvas.toDataURL('image/png'));
            } catch { resolve(null); }
        };
        img.onerror = () => resolve(null);
        img.src = url;
    });
};

export async function downloadInvoicePDF(order, user, currency = 'COP') {
    try {
        const { jsPDF } = await import('jspdf');
        const { autoTable } = await import('jspdf-autotable');

        const doc = new jsPDF('p', 'pt');
        const blue = [26, 115, 232];       // #1A73E8
        const lightBlue = [232, 240, 254]; // #E8F0FE
        const pageW = doc.internal.pageSize.getWidth();

        // --- Logo ---
        let logoLoaded = false;
        try {
            const logoBase64 = await loadImageAsBase64(window.location.origin + '/assets/images/logo.png');
            if (logoBase64) { doc.addImage(logoBase64, 'PNG', 40, 25, 120, 45); logoLoaded = true; }
        } catch { /* skip logo */ }
        if (!logoLoaded) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.setTextColor(...blue);
            doc.text('Kio Gloss', 40, 55);
        }

        // --- Company info ---
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text('Kio Gloss', 170, 40);
        doc.text('kiogloss@gmail.com', 170, 55);
        doc.text('+57 300 123 4567', 170, 70);

        // --- Invoice title & number ---
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(...blue);
        doc.text('FACTURA', pageW - 40, 42, { align: 'right' });
        doc.setFontSize(11);
        doc.setTextColor(80);
        doc.text(`N° ${String(order.id).padStart(5, '0')}`, pageW - 40, 58, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text(order.date || new Date().toLocaleDateString('es-CO'), pageW - 40, 73, { align: 'right' });

        // --- Separator line ---
        doc.setDrawColor(...blue);
        doc.setLineWidth(2);
        doc.line(40, 88, pageW - 40, 88);

        // --- Bill to ---
        // Los datos de entrega salen del snapshot de la orden (order.user),
        // NUNCA de la dirección actual del usuario: la factura es un
        // documento histórico y debe reflejar el envío tal como se hizo.
        autoTable(doc, {
            startY: 100,
            head: [['Facturar a']],
            body: [
                [order.user?.name || user?.name || 'Cliente'],
                [order.user?.phoneNumber || user?.phoneNumber || ''],
                [user?.email || ''],
                [order.user?.address || ''],
            ].filter(row => row[0]),
            headStyles: { fillColor: blue, fontSize: 10, font: 'helvetica' },
            bodyStyles: { textColor: [0, 0, 0], fontSize: 9, cellPadding: 4 },
            tableWidth: 200,
            margin: { left: 40 },
            theme: 'grid',
            styles: { lineColor: [220, 220, 220], lineWidth: 0.5 },
        });

        // --- Order status ---
        autoTable(doc, {
            startY: 100,
            head: [['Detalle del Pedido']],
            body: [
                [`Estado: ${order.status || 'PENDIENTE'}`],
            ],
            headStyles: { fillColor: blue, fontSize: 10, font: 'helvetica' },
            bodyStyles: { textColor: [0, 0, 0], fontSize: 9, cellPadding: 4 },
            tableWidth: 180,
            margin: { left: pageW - 220 },
            theme: 'grid',
            styles: { lineColor: [220, 220, 220], lineWidth: 0.5 },
        });

        // --- Products table ---
        const productsY = Math.max(doc.lastAutoTable?.finalY ?? 190, 190) + 20;
        const products = (order.shopping || []).map(item => ({
            descripcion: (item.name || item.title || 'Producto') + (item.variantDetails ? `\n${item.variantDetails}` : ''),
            cantidad: item.quantity || 1,
            precioUnitario: formatPrice(item.price, currency),
            importe: formatPrice(Number(item.price) * (item.quantity || 1), currency),
        }));

        autoTable(doc, {
            startY: productsY,
            columns: [
                { header: 'Descripción', dataKey: 'descripcion' },
                { header: 'Cant.', dataKey: 'cantidad' },
                { header: 'Precio Unitario', dataKey: 'precioUnitario' },
                { header: 'Importe', dataKey: 'importe' },
            ],
            body: products,
            headStyles: { fillColor: blue, fontSize: 10, font: 'helvetica', halign: 'center' },
            bodyStyles: { textColor: [30, 30, 30], fontSize: 9, cellPadding: 6 },
            columnStyles: {
                0: { cellWidth: 'auto' },
                1: { halign: 'center', cellWidth: 50 },
                2: { halign: 'right', cellWidth: 110 },
                3: { halign: 'right', cellWidth: 110 },
            },
            margin: { left: 40, right: 40 },
            theme: 'striped',
            alternateRowStyles: { fillColor: [232, 240, 254] },
            styles: { lineColor: [220, 220, 220], lineWidth: 0.3 },
        });

        // --- Totals table ---
        const totalsY = (doc.lastAutoTable?.finalY ?? productsY) + 10;
        const subtotal = Number(order.amount) || 0;
        autoTable(doc, {
            startY: totalsY,
            body: [
                ['Subtotal', formatPrice(subtotal, currency)],
                ['Envío', 'Gratis'],
                ['TOTAL', formatPrice(subtotal, currency)],
            ],
            tableWidth: 220,
            margin: { left: pageW - 260 },
            theme: 'plain',
            columnStyles: {
                0: { halign: 'right', fontStyle: 'bold', fillColor: blue, textColor: [255, 255, 255], cellPadding: 6 },
                1: { halign: 'center', fillColor: lightBlue, textColor: [30, 30, 30], cellPadding: 6 },
            },
            styles: { fontSize: 10, lineColor: [220, 220, 220], lineWidth: 0.3 },
        });

        // --- Footer ---
        const footerY = doc.internal.pageSize.getHeight() - 60;
        doc.setDrawColor(...blue);
        doc.setLineWidth(1);
        doc.line(40, footerY, pageW - 40, footerY);

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(120);
        doc.text('Gracias por tu confianza en Kio Gloss', pageW / 2, footerY + 18, { align: 'center' });
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(...blue);
        doc.text('¡Gracias por tu compra! — Kio Gloss', pageW / 2, footerY + 35, { align: 'center' });

        doc.save(`factura-${order.id}.pdf`);
    } catch (err) {
        console.error('Error generando PDF:', err);
        alert('Error al generar la factura. Intenta de nuevo.');
    }
}
