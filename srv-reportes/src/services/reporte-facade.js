const PDFDocument = require('pdfkit');

function dateTime() {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'medium'
  }).format(new Date());
}

function dateOnly() {
  return new Intl.DateTimeFormat('en-CA').format(new Date());
}

class ReporteFacade {
  generarReporte(personas, correo, response) {
    try {
      const filename = 'reporte_personas_' + dateOnly() + '.pdf';
      response.setHeader('Content-Type', 'application/pdf');
      response.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');

      const doc = new PDFDocument({ size: 'A4', margin: 48, bufferPages: true });
      doc.pipe(response);
      doc.font('Helvetica-Bold').fontSize(18).text('Reporte de personas', { align: 'center' });
      doc.moveDown(0.5);
      doc.font('Helvetica').fontSize(10);
      doc.text('Generado: ' + dateTime());
      doc.text('Solicitado por: ' + (correo || 'correo no disponible'));
      doc.text('Total de personas: ' + personas.length);
      doc.moveDown();

      if (personas.length === 0) {
        doc.font('Helvetica-Bold').fontSize(13).text('No hay personas registradas.');
      } else {
        personas.forEach((persona, index) => this.#persona(doc, persona, index + 1));
      }

      const range = doc.bufferedPageRange();
      for (let page = range.start; page < range.start + range.count; page += 1) {
        doc.switchToPage(page);
        doc.font('Helvetica').fontSize(8).text(
          'Página ' + (page + 1) + ' de ' + range.count,
          48,
          doc.page.height - 30,
          { align: 'center', width: doc.page.width - 96 }
        );
      }
      doc.end();
    } catch (error) {
      console.error('Error generando PDF:', error.message);
      throw error;
    }
  }

  #persona(doc, persona, number) {
    if (doc.y > doc.page.height - 150) doc.addPage();
    doc.font('Helvetica-Bold').fontSize(13).text(number + '. ' + persona.nombres + ' ' + persona.apellidos);
    doc.font('Helvetica').fontSize(10);
    doc.text('Fecha de nacimiento: ' + persona.fechaNacimiento);
    doc.text('Edad: ' + persona.edad + ' años');
    doc.text('Ciudad: ' + persona.ciudad);
    doc.moveDown(0.25);
    doc.font('Helvetica-Bold').text('Teléfonos:');
    if (!persona.telefonos || persona.telefonos.length === 0) {
      doc.font('Helvetica').text('Sin registros', { indent: 12 });
    } else {
      persona.telefonos.forEach((phone) => {
        doc.font('Helvetica').text(
          phone.numero + ' | ' + phone.tipo + ' | ' + (phone.activo ? 'Activo' : 'Inactivo'),
          { indent: 12 }
        );
      });
    }
    doc.font('Helvetica-Bold').text('Perfiles sociales:');
    if (!persona.perfilesSociales || persona.perfilesSociales.length === 0) {
      doc.font('Helvetica').text('Sin registros', { indent: 12 });
    } else {
      persona.perfilesSociales.forEach((profile) => {
        doc.font('Helvetica').text(
          profile.redSocial + ' | ' + profile.urlPerfil,
          { indent: 12, width: doc.page.width - 96 }
        );
      });
    }
    doc.moveDown(0.8);
  }
}

module.exports = new ReporteFacade();

