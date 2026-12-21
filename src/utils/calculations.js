import { INSTRUMEN_1_SECTIONS } from '../data/instrumen1';
import { INSTRUMEN_5_SECTIONS } from '../data/instrumen5';

export function formatScore(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return Number(value).toFixed(2);
}

export function formatPercent(ratio) {
  if (ratio === null || ratio === undefined || Number.isNaN(ratio)) return '—';
  return `${(Number(ratio) * 100).toFixed(1)}%`;
}

/**
 * Menghitung rata-rata per aspek, ringkasan per bagian, dan total keseluruhan
 * sesuai rumus Excel pada Instrumen 1.
 */
export function calculateInstrumen1Summary(scores = {}) {
  const sectionSummaries = INSTRUMEN_1_SECTIONS.map((section) => {
    let jumlahButir = 0;
    let butirTerisi = 0;
    let totalSkor = 0;

    const aspectSummaries = section.aspects.map((aspect) => {
      const validScores = aspect.items
        .map((item) => Number(scores[item.id]))
        .filter((val) => val >= 1 && val <= 4);

      const count = aspect.items.length;
      const filled = validScores.length;
      const sum = validScores.reduce((acc, cur) => acc + cur, 0);

      jumlahButir += count;
      butirTerisi += filled;
      totalSkor += sum;

      return {
        code: aspect.code,
        title: aspect.title,
        jumlahButir: count,
        butirTerisi: filled,
        average: filled > 0 ? sum / filled : null,
      };
    });

    const skorMaksimum = jumlahButir * 4;
    const rataRata = butirTerisi > 0 ? totalSkor / butirTerisi : null;
    const persentase = skorMaksimum > 0 ? totalSkor / skorMaksimum : 0;

    return {
      id: section.id,
      no: section.no,
      title: section.shortTitle,
      jumlahButir,
      butirTerisi,
      totalSkor,
      skorMaksimum,
      rataRata,
      persentase,
      aspectSummaries,
    };
  });

  const totalButir = sectionSummaries.reduce((acc, s) => acc + s.jumlahButir, 0);
  const totalTerisi = sectionSummaries.reduce((acc, s) => acc + s.butirTerisi, 0);
  const totalSkor = sectionSummaries.reduce((acc, s) => acc + s.totalSkor, 0);
  const totalMaksimum = sectionSummaries.reduce((acc, s) => acc + s.skorMaksimum, 0);

  return {
    sections: sectionSummaries,
    overall: {
      jumlahButir: totalButir,
      butirTerisi: totalTerisi,
      totalSkor,
      skorMaksimum: totalMaksimum,
      rataRata: totalTerisi > 0 ? totalSkor / totalTerisi : null,
      persentase: totalMaksimum > 0 ? totalSkor / totalMaksimum : 0,
    },
  };
}

/**
 * Menghitung ringkasan Ya/Tidak/% Ya per bagian dan total
 * sesuai rumus Excel pada sheet 'Ringkasan' Instrumen 5.
 */
export function calculateInstrumen5Summary(answers = {}) {
  const sectionSummaries = INSTRUMEN_5_SECTIONS.map((section) => {
    const jumlahButir = section.items.length;
    let ya = 0;
    let tidak = 0;

    section.items.forEach((item) => {
      const val = answers[item.id];
      if (val === 'Ya') ya += 1;
      else if (val === 'Tidak') tidak += 1;
    });

    const terjawab = ya + tidak;
    const persentaseYa = terjawab > 0 ? ya / terjawab : null;

    return {
      code: section.code,
      title: section.title,
      jumlahButir,
      ya,
      tidak,
      terjawab,
      persentaseYa,
    };
  });

  const totalButir = sectionSummaries.reduce((acc, s) => acc + s.jumlahButir, 0);
  const totalYa = sectionSummaries.reduce((acc, s) => acc + s.ya, 0);
  const totalTidak = sectionSummaries.reduce((acc, s) => acc + s.tidak, 0);
  const totalTerjawab = totalYa + totalTidak;

  return {
    sections: sectionSummaries,
    overall: {
      jumlahButir: totalButir,
      ya: totalYa,
      tidak: totalTidak,
      terjawab: totalTerjawab,
      persentaseYa: totalTerjawab > 0 ? totalYa / totalTerjawab : null,
    },
  };
}
