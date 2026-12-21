const NAMA = `Ripan Maulana|Nunung Ratnaningsih|Shofiyatul Majdiyah|Dewi Widiyastuti|Asniyah Nailasariy|Laily Nur Arifa|Mustahdi|Moch. Ghozali|Ahmad Faozan|Soleh Baedhowi|Syaekudin|Mufatiroh|Tatik Pujiani|Nurwastuti Setyowati|Cecep Anwar|Heri Mujianto|Hindatul Latifah|Nurlailah|Siti Nurhayati|Cecep Ghozali Rahmatulloh|Aini Mahabbati|Hery Nugroho|Mamik Rosyita|Abdulloh Hamid|Salamah Agung`.split('|');
const DATA = [[{"title": "Bagian 1 - Kegiatan Awal / A. Menciptakan suasana positif dan inklusif", "items": [[1, "Menyapa peserta dengan ramah dan menghargai."], [2, "Mengondisikan lingkungan fisik dan psikis peserta pelatihan."]]}, {"title": "Bagian 1 - Kegiatan Awal / B. Menjelaskan tujuan dan manfaat yang jelas (relevansi)", "items": [[3, "Menyampaikan tujuan pembelajaran."], [4, "Mengaitkan materi pembelajaran dengan peran peserta di sekolah atau tanggung jawab baru."]]}, {"title": "Bagian 1 - Kegiatan Awal / C. Mendorong keterlibatan awal dan rasa ingin tahu", "items": [[5, "Mengajukan pertanyaan pemantik atau studi kasus singkat."], [6, "Memberi kesempatan peserta berbagi pengalaman terkait topik."]]}, {"title": "Bagian 2 - Kegiatan Inti / A. Melaksanakan pembelajaran dengan pendekatan MODERAT", "items": [[1, "Menunjukkan pengalaman belajar Mengenali Diri Sendiri"], [2, "Memfasilitasi Observasi"], [3, "Mendorong peserta melakukan Diskusi."], [4, "Memfasilitasi Eksplorasi."], [5, "Memantik Refleksi."], [6, "Mengembangkan Aksi."], [7, "Merancang Tindak Lanjut."]]}, {"title": "Bagian 2 - Kegiatan Inti / B. Melaksanakan pembelajaran berkesadaran", "items": [[8, "Menunjukkan perhatian kepada peserta selama proses pembelajaran."], [9, "Merespons pertanyaan dan pendapat peserta secara tepat."]]}, {"title": "Bagian 2 - Kegiatan Inti / C. Melaksanakan pembelajaran bermakna", "items": [[10, "Mengaitkan materi dengan pengalaman, pengetahuan awal, dan kebutuhan peserta."], [11, "Memberikan contoh konkret yang relevan dengan konteks."]]}, {"title": "Bagian 2 - Kegiatan Inti / D. Melaksanakan pembelajaran menggembirakan", "items": [[12, "Menggunakan metode yang bervariasi sesuai tujuan dan kebutuhan peserta."], [13, "Memberikan pengalaman belajar yang relevan dengan alokasi waktu."]]}, {"title": "Bagian 2 - Kegiatan Inti / E. Menggunakan sumber belajar/media pembelajaran", "items": [[14, "Melibatkan penggunaan media visual, audio, dan audiovisual."], [15, "Melibatkan penggunaan media interaktif/digital."]]}, {"title": "Bagian 3 - Kegiatan Penutup / A. Mendorong refleksi dan pemaknaan", "items": [[1, "Memfasilitasi refleksi terhadap apa yang telah dipelajari."], [2, "Membantu peserta mengidentifikasi kekuatan dan area yang perlu ditingkatkan."], [3, "Membantu peserta mengaitkan pembelajaran dengan tujuan awal mereka."]]}, {"title": "Bagian 3 - Kegiatan Penutup / B. Mendorong aplikasi dan transfer pembelajaran", "items": [[4, "Mendorong peserta memikirkan penerapan pembelajaran dalam konteks nyata."], [5, "Memberi kesempatan berbagi rencana tindakan (jika relevan)."]]}, {"title": "Bagian 3 - Kegiatan Penutup / C. Memberikan umpan balik dan penguatan", "items": [[6, "Memberikan umpan balik yang spesifik dan konstruktif selama proses."], [7, "Merangkum poin penting dan memberikan penegasan positif."]]}, {"title": "Bagian 3 - Kegiatan Penutup / D. Mengevaluasi pembelajaran", "items": [[8, "Menggunakan metode evaluasi yang relevan (misalnya umpan balik lisan, kuesioner singkat)."]]}, {"title": "Bagian 3 - Kegiatan Penutup / E. Menutup sesi dengan jelas", "items": [[9, "Menyampaikan terima kasih dan menutup sesi dengan positif."]]}], [{"title": "A. Isi buku panduan", "items": [[1, "Nama program atau kegiatan"], [2, "Tujuan kegiatan"], [3, "Jadwal kegiatan"], [4, "Tempat dan waktu kegiatan"], [5, "Struktur program"], [6, "Daftar narasumber, pengajar, peserta"]]}, {"title": "B. Ketersediaan daftar hadir", "items": [[7, "Daftar hadir peserta pelatihan"], [8, "Daftar hadir pengajar"]]}, {"title": "C. Pengaturan kelas di LMS", "items": [[9, "Semua peserta tes substansi terdaftar di LMS."], [10, "Pengajar terdaftar di LMS."], [11, "Setiap kelas berisi maksimal 40 peserta."], [12, "Setiap kelas memiliki minimal 2 pengajar."], [13, "Peserta dapat mengakses LMS."]]}, {"title": "E. Prasarana pelatihan", "items": [[21, "Ruang belajar dapat menampung 30–40 peserta."], [22, "Daya listrik mencukupi kebutuhan laptop pengajar dan peserta."], [23, "Panitia memiliki ruang sekretariat."], [24, "Tempat ibadah memadai."], [25, "Toilet tersedia, kondisi baik dan bersih"]]}, {"title": "F. Sarana pelatihan", "items": [[26, "Meja dan kursi cukup untuk semua pengajar dan peserta."], [27, "Jaringan internet memadai."], [28, "Sekretariat memiliki printer, laptop, dan perlengkapan pelatihan."], [29, "Proyektor LCD dan layar tersedia."], [30, "Pengeras suara, papan kertas (flipchart), dan spidol tersedia."], [31, "Steker, stopkontak, dan kabel tersedia."], [32, "Perlengkapan P3K tersedia."]]}]];
function buatSistemSupervisi() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('SS')) throw new Error('Sistem sudah dibuat. Lihat log fungsi lihatLink.');
  const ss = SpreadsheetApp.create('Supervisi PPKB Guru PAI - Rekap dan Dashboard');
  const links = ss.getSheets()[0]; links.setName('LINK FORM');
  links.appendRow(['Instrumen','Link pengisian','Link edit']);
  DATA.forEach((groups,k)=>{
    const n=k===0?1:5;
    const f=FormApp.create('Instrumen '+n+' - '+(k===0?'Observasi Tatap Muka di Kelas':'Administrasi dan Sarana Prasarana'));
    f.setDescription('Supervisi PPKB Guru PAI | Direktorat Pendidikan Agama Islam, Kementerian Agama RI');
    f.setConfirmationMessage('Terima kasih. Hasil supervisi telah direkam.');
    ['Nama program/kegiatan','Lokasi / penyelenggara'].forEach(t=>f.addTextItem().setTitle(t).setRequired(true));
    f.addDateItem().setTitle('Hari, tanggal').setRequired(true);
    f.addMultipleChoiceItem().setTitle(k===0?'Nama fasilitator yang diamati':'Nama admin pendamping').setChoiceValues(NAMA).showOtherOption(true).setRequired(true);
    f.addTextItem().setTitle('Nama supervisor/observer').setRequired(true);
    const mapping=[];
    groups.forEach((g,i)=>{
      f.addPageBreakItem().setTitle(g.title);
      if(k===0) f.addSectionHeaderItem().setTitle('Skala penilaian').setHelpText('4 = seluruh indikator terpenuhi; 3 = dua indikator atau lebih, tetapi tidak semua; 2 = satu indikator terpenuhi; 1 = tidak ada indikator terpenuhi.');
      g.items.forEach(([num,t])=>{
        const q=f.addMultipleChoiceItem().setTitle('['+(i+1)+'.'+num+'] '+t).setChoiceValues(k===0?['1','2','3','4']:['Ya','Tidak']).setRequired(true);
        f.addParagraphTextItem().setTitle('Catatan ['+(i+1)+'.'+num+']');
        mapping.push({id:q.getId(),group:i});
      });
    });
    f.addPageBreakItem().setTitle('Kesimpulan dan rekomendasi');
    (k===0?['Kelebihan','Area yang perlu ditingkatkan','Umpan balik']:['Kesimpulan','Rekomendasi tindak lanjut']).forEach(t=>f.addParagraphTextItem().setTitle(t));
    f.setDestination(FormApp.DestinationType.SPREADSHEET,ss.getId());
    if(typeof f.setPublished==='function') f.setPublished(true);
    const ids=f.getItems().filter(x=>['Nama fasilitator yang diamati','Nama admin pendamping','Nama supervisor/observer','Nama program/kegiatan','Lokasi / penyelenggara','Hari, tanggal'].includes(x.getTitle())).map(x=>[x.getTitle(),x.getId()]);
    props.setProperty('FORM_'+f.getId(),JSON.stringify({k,mapping,ids}));
    const r=ss.insertSheet('REKAP '+n);
    r.appendRow(['Waktu kirim','Nama dinilai','Supervisor','Program','Lokasi','Tanggal','Total skor','Maksimum','Capaian',...groups.map(g=>g.title),'ID respons']);
    r.getRange('I2:'+col(9+groups.length)).setNumberFormat('0.0%');
    formatHeader(r);
    links.appendRow(['Instrumen '+n,f.getPublishedUrl(),f.getEditUrl()]);
    ScriptApp.newTrigger('olahRespons').forForm(f).onFormSubmit().create();
  });
  props.setProperty('SS',ss.getId());
  formatHeader(links); links.setColumnWidth(2,430); links.setColumnWidth(3,430);
  buatDashboard(ss,0); buatDashboard(ss,1);
  Logger.log(ss.getUrl());
}
function col(n){let s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}return s;}
function formatHeader(s){s.setFrozenRows(1);s.getRange(1,1,1,s.getLastColumn()).setBackground('#17365d').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);s.setRowHeight(1,48);s.setColumnWidths(1,s.getLastColumn(),155);}
function olahRespons(e){
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    const p=PropertiesService.getScriptProperties();const m=JSON.parse(p.getProperty('FORM_'+e.source.getId()));
    const ss=SpreadsheetApp.openById(p.getProperty('SS'));const s=ss.getSheetByName('REKAP '+(m.k===0?1:5));
    const a={};e.response.getItemResponses().forEach(x=>a[x.getItem().getId()]=x.getResponse());
    const id=e.response.getId();const last=10+DATA[m.k].length;
    if(s.getLastRow()>1 && s.getRange(2,last,s.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true).findNext())return;
    const v=Object.fromEntries(m.ids.map(([t,i])=>[t,a[i]]));
    const sums=DATA[m.k].map(()=>0);const counts=DATA[m.k].map(()=>0);
    m.mapping.forEach(q=>{sums[q.group]+=m.k===0?Number(a[q.id]):(a[q.id]==='Ya'?1:0);counts[q.group]++;});
    const total=sums.reduce((x,y)=>x+y,0),max=m.mapping.length*(m.k===0?4:1);
    s.appendRow([e.response.getTimestamp(),v['Nama fasilitator yang diamati']||v['Nama admin pendamping'],v['Nama supervisor/observer'],v['Nama program/kegiatan'],v['Lokasi / penyelenggara'],v['Hari, tanggal'],total,max,total/max,...sums.map((x,i)=>x/(counts[i]*(m.k===0?4:1))),id]);
    SpreadsheetApp.flush();
  }finally{lock.releaseLock();}
}
function buatDashboard(ss,k){
  const n=k===0?1:5, r='REKAP '+n, d=ss.insertSheet('DASHBOARD '+n);
  d.getRange('A1:C1').setValues([['Nama dinilai','Jumlah penilaian','Rata-rata capaian']]);
  d.getRange('A2').setFormula(`=IFERROR(QUERY('${r}'!B2:I,"select B,count(B),avg(I) where B is not null group by B label B '',count(B) '',avg(I) ''",0),"")`);
  d.getRange('C2:C').setNumberFormat('0.0%');
  d.getRange('E1:F1').setValues([['Aspek','Rata-rata capaian']]);
  DATA[k].forEach((g,i)=>{d.getRange(i+2,5).setValue(g.title);d.getRange(i+2,6).setFormula(`=IFERROR(AVERAGE('${r}'!${col(10+i)}2:${col(10+i)}),"")`);});
  d.getRange('F2:F').setNumberFormat('0.0%');
  d.getRange('H1:I1').setValues([['Status','Jumlah']]);
  d.getRange('H2:I3').setValues([['Skor diperoleh',`=SUM('${r}'!G2:G)`],['Selisih dari maksimum',`=SUM('${r}'!H2:H)-I2`]]);
  formatHeader(d);d.setColumnWidth(1,240);d.setColumnWidth(5,430);d.setColumnWidth(8,220);
  const chart=(type,ranges,row,title,height)=>{let b=d.newChart().setChartType(type).setPosition(row,11,0,0).setOption('title',title).setOption('width',850).setOption('height',height);ranges.forEach(x=>b.addRange(d.getRange(x)));if(type===Charts.ChartType.BAR)b.setOption('hAxis',{format:'percent',viewWindow:{min:0,max:1}}).setOption('legend',{position:'none'});d.insertChart(b.build());};
  chart(Charts.ChartType.BAR,['A1:A','C1:C'],2,'Rata-rata capaian per nama',650);
  chart(Charts.ChartType.BAR,['E1:F'+(DATA[k].length+1)],36,'Capaian per aspek',500);
  chart(Charts.ChartType.PIE,['H1:I3'],64,k===0?'Skor diperoleh vs selisih maksimum':'Pemenuhan Ya vs Tidak',340);
}
function lihatLink(){const id=PropertiesService.getScriptProperties().getProperty('SS');if(!id)throw new Error('Jalankan buatSistemSupervisi dahulu.');Logger.log(SpreadsheetApp.openById(id).getUrl());}
