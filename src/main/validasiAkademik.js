const { validasiIpk } = require('./validasiIpk');

function validasiSemester(semester, semesterMin = 3) {
  if (typeof semester !== 'number' || !Number.isInteger(semester) || semester < 1 || semester > 14) {
    return {
      status: 'ERROR',
      pesan: 'Semester harus bilangan bulat 1-14',
    };
  }

  if (semester < semesterMin) {
    return {
      status: 'DITOLAK',
      pesan: `Semester minimum ${semesterMin}`,
    };
  }

  return {
    status: 'ELIGIBLE',
    pesan: 'Semester memenuhi syarat',
  };
}

function validasiIps(ips) {
  if (typeof ips !== 'number' || !Number.isFinite(ips) || ips < 0 || ips > 4) {
    return {
      status: 'ERROR',
      pesan: 'IPS harus angka 0.00 - 4.00',
    };
  }

  return {
    status: 'VALID',
    pesan: 'IPS valid',
  };
}

function validasiSks(sks) {
  if (typeof sks !== 'number' || !Number.isInteger(sks) || sks < 1 || sks > 200) {
    return {
      status: 'ERROR',
      pesan: 'SKS harus bilangan bulat 1-200',
    };
  }

  return {
    status: 'VALID',
    pesan: 'SKS valid',
  };
}

function validasiAkademik(data = {}, config = {}) {
  const ipkMin = typeof config.ipkMin === 'number' ? config.ipkMin : 3.0;
  const semesterMin = typeof config.semesterMin === 'number' ? config.semesterMin : 3;

  const hasilIpk = validasiIpk(data.ipk, ipkMin);
  const hasilSemester = validasiSemester(data.semester, semesterMin);
  const hasilIps = validasiIps(data.ips);
  const hasilSks = validasiSks(data.sks);

  const layak =
    hasilIpk.status === 'ELIGIBLE' &&
    hasilSemester.status === 'ELIGIBLE' &&
    hasilIps.status === 'VALID' &&
    hasilSks.status === 'VALID';

  return {
    layak,
    hasil: {
      ipk: hasilIpk,
      semester: hasilSemester,
      ips: hasilIps,
      sks: hasilSks,
    },
  };
}

module.exports = {
  validasiSemester,
  validasiIps,
  validasiSks,
  validasiAkademik,
};
